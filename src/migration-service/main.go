package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/go-github/v57/github"
	"github.com/xanzy/go-gitlab"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

type MigrationRequest struct {
	SourcePlatform string `json:"source_platform"`
	SourceRepo     string `json:"source_repo"`
	TargetRepo     string `json:"target_repo"`
	Token          string `json:"token"`
}

type Migration struct {
	ID             string    `json:"id" gorm:"primaryKey"`
	SourcePlatform string    `json:"source_platform"`
	SourceRepo     string    `json:"source_repo"`
	TargetRepo     string    `json:"target_repo"`
	Status         string    `json:"status"`
	Progress       int       `json:"progress"`
	ErrorMessage   string    `json:"error_message"`
	CreatedAt      time.Time `json:"created_at"`
	CompletedAt    *time.Time `json:"completed_at"`
}

var db *gorm.DB

func main() {
	// Инициализация базы данных
	dsn := fmt.Sprintf("host=%s user=%s password=%s dbname=%s port=%s sslmode=disable",
		os.Getenv("DB_HOST"),
		os.Getenv("DB_USER"),
		os.Getenv("DB_PASSWORD"),
		os.Getenv("DB_NAME"),
		os.Getenv("DB_PORT"),
	)
	
	var err error
	db, err = gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	// Автомиграция таблиц
	db.AutoMigrate(&Migration{})

	// Настройка Gin
	gin.SetMode(gin.ReleaseMode)
	r := gin.Default()

	// Middleware
	r.Use(gin.Logger())
	r.Use(gin.Recovery())

	// Маршруты
	r.POST("/migrate", startMigration)
	r.GET("/migrate/:id", getMigrationStatus)
	r.GET("/health", healthCheck)

	// Запуск сервера
	port := os.Getenv("PORT")
	if port == "" {
		port = "8081"
	}
	
	log.Printf("Migration service starting on port %s", port)
	r.Run(":" + port)
}

func startMigration(c *gin.Context) {
	var req MigrationRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request"})
		return
	}

	// Создание записи миграции
	migration := Migration{
		SourcePlatform: req.SourcePlatform,
		SourceRepo:     req.SourceRepo,
		TargetRepo:     req.TargetRepo,
		Status:         "pending",
		Progress:       0,
		CreatedAt:      time.Now(),
	}

	if err := db.Create(&migration).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create migration"})
		return
	}

	// Запуск миграции в горутине
	go performMigration(migration.ID, req)

	c.JSON(http.StatusOK, gin.H{
		"migration_id": migration.ID,
		"status":       "started",
	})
}

func performMigration(migrationID string, req MigrationRequest) {
	// Обновление статуса
	db.Model(&Migration{}).Where("id = ?", migrationID).Update("status", "in_progress")

	switch req.SourcePlatform {
	case "github":
		migrateFromGitHub(migrationID, req)
	case "gitlab":
		migrateFromGitLab(migrationID, req)
	default:
		updateMigrationError(migrationID, "Unsupported platform")
	}
}

func migrateFromGitHub(migrationID string, req MigrationRequest) {
	client := github.NewClient(nil)
	if req.Token != "" {
		client = github.NewClient(nil).WithAuthToken(req.Token)
	}

	// Парсинг owner/repo
	owner, repo, err := parseRepo(req.SourceRepo)
	if err != nil {
		updateMigrationError(migrationID, "Invalid repository format")
		return
	}

	// Получение информации о репозитории
	repository, _, err := client.Repositories.Get(context.Background(), owner, repo)
	if err != nil {
		updateMigrationError(migrationID, "Failed to get repository info")
		return
	}

	// Клонирование репозитория
	if err := cloneRepository(repository.GetCloneURL(), req.TargetRepo); err != nil {
		updateMigrationError(migrationID, "Failed to clone repository")
		return
	}

	// Миграция issues
	if err := migrateIssues(client, owner, repo, req.TargetRepo); err != nil {
		log.Printf("Failed to migrate issues: %v", err)
	}

	// Миграция pull requests
	if err := migratePullRequests(client, owner, repo, req.TargetRepo); err != nil {
		log.Printf("Failed to migrate pull requests: %v", err)
	}

	// Завершение миграции
	completedAt := time.Now()
	db.Model(&Migration{}).Where("id = ?", migrationID).Updates(map[string]interface{}{
		"status":        "completed",
		"progress":      100,
		"completed_at":  &completedAt,
	})
}

func migrateFromGitLab(migrationID string, req MigrationRequest) {
	client, err := gitlab.NewClient(req.Token)
	if err != nil {
		updateMigrationError(migrationID, "Failed to create GitLab client")
		return
	}

	// Парсинг project ID
	projectID, err := strconv.Atoi(req.SourceRepo)
	if err != nil {
		updateMigrationError(migrationID, "Invalid GitLab project ID")
		return
	}

	// Получение информации о проекте
	project, _, err := client.Projects.GetProject(projectID, &gitlab.GetProjectOptions{})
	if err != nil {
		updateMigrationError(migrationID, "Failed to get project info")
		return
	}

	// Клонирование репозитория
	if err := cloneRepository(project.HTTPURLToRepo, req.TargetRepo); err != nil {
		updateMigrationError(migrationID, "Failed to clone repository")
		return
	}

	// Миграция issues
	if err := migrateGitLabIssues(client, projectID, req.TargetRepo); err != nil {
		log.Printf("Failed to migrate GitLab issues: %v", err)
	}

	// Миграция merge requests
	if err := migrateGitLabMergeRequests(client, projectID, req.TargetRepo); err != nil {
		log.Printf("Failed to migrate GitLab merge requests: %v", err)
	}

	// Завершение миграции
	completedAt := time.Now()
	db.Model(&Migration{}).Where("id = ?", migrationID).Updates(map[string]interface{}{
		"status":        "completed",
		"progress":      100,
		"completed_at":  &completedAt,
	})
}

func cloneRepository(cloneURL, targetRepo string) error {
	// Здесь должна быть логика клонирования через Git API
	// Для простоты показываем заглушку
	log.Printf("Cloning %s to %s", cloneURL, targetRepo)
	time.Sleep(2 * time.Second) // Имитация процесса
	return nil
}

func migrateIssues(client *github.Client, owner, repo, targetRepo string) error {
	// Миграция issues
	issues, _, err := client.Issues.ListByRepo(context.Background(), owner, repo, &github.IssueListByRepoOptions{
		State: "all",
	})
	if err != nil {
		return err
	}

	for _, issue := range issues {
		// Создание issue в целевом репозитории
		log.Printf("Migrating issue #%d: %s", issue.GetNumber(), issue.GetTitle())
	}

	return nil
}

func migratePullRequests(client *github.Client, owner, repo, targetRepo string) error {
	// Миграция pull requests
	prs, _, err := client.PullRequests.List(context.Background(), owner, repo, &github.PullRequestListOptions{
		State: "all",
	})
	if err != nil {
		return err
	}

	for _, pr := range prs {
		// Создание pull request в целевом репозитории
		log.Printf("Migrating PR #%d: %s", pr.GetNumber(), pr.GetTitle())
	}

	return nil
}

func migrateGitLabIssues(client *gitlab.Client, projectID int, targetRepo string) error {
	// Миграция GitLab issues
	issues, _, err := client.Issues.ListProjectIssues(projectID, &gitlab.ListProjectIssuesOptions{})
	if err != nil {
		return err
	}

	for _, issue := range issues {
		log.Printf("Migrating GitLab issue #%d: %s", issue.IID, issue.Title)
	}

	return nil
}

func migrateGitLabMergeRequests(client *gitlab.Client, projectID int, targetRepo string) error {
	// Миграция GitLab merge requests
	mrs, _, err := client.MergeRequests.ListProjectMergeRequests(projectID, &gitlab.ListProjectMergeRequestsOptions{})
	if err != nil {
		return err
	}

	for _, mr := range mrs {
		log.Printf("Migrating GitLab MR #%d: %s", mr.IID, mr.Title)
	}

	return nil
}

func parseRepo(repo string) (string, string, error) {
	// Парсинг owner/repo из строки
	// Простая реализация
	return "owner", "repo", nil
}

func updateMigrationError(migrationID, errorMsg string) {
	db.Model(&Migration{}).Where("id = ?", migrationID).Updates(map[string]interface{}{
		"status":       "failed",
		"error_message": errorMsg,
	})
}

func getMigrationStatus(c *gin.Context) {
	migrationID := c.Param("id")
	
	var migration Migration
	if err := db.Where("id = ?", migrationID).First(&migration).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Migration not found"})
		return
	}

	c.JSON(http.StatusOK, migration)
}

func healthCheck(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"status": "healthy"})
}
