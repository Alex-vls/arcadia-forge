package main

import (
	"bytes"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/go-redis/redis/v8"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

type WebhookPayload struct {
	Event       string                 `json:"event"`
	InvoiceID   string                 `json:"invoice_id"`
	Amount      string                 `json:"amount"`
	Currency    string                 `json:"currency"`
	Timestamp   int64                  `json:"timestamp"`
	Signature   string                 `json:"signature"`
	Metadata    map[string]interface{} `json:"metadata"`
}

type Bounty struct {
	ID              string  `json:"id" gorm:"primaryKey"`
	RepoID          int64   `json:"repo_id"`
	IssueID         int64   `json:"issue_id"`
	Amount          float64 `json:"amount"`
	Currency        string  `json:"currency"`
	CreatorAddress  string  `json:"creator_address"`
	AssigneeAddress string  `json:"assignee_address"`
	Status          string  `json:"status"`
	ContractAddress string  `json:"contract_address"`
	TransactionHash string  `json:"transaction_hash"`
	CreatedAt       time.Time `json:"created_at"`
	UpdatedAt       time.Time `json:"updated_at"`
}

var (
	db  *gorm.DB
	rdb *redis.Client
)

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

	// Инициализация Redis
	rdb = redis.NewClient(&redis.Options{
		Addr:     os.Getenv("REDIS_ADDR"),
		Password: os.Getenv("REDIS_PASSWORD"),
		DB:       0,
	})

	// Настройка Gin
	gin.SetMode(gin.ReleaseMode)
	r := gin.Default()

	// Middleware
	r.Use(gin.Logger())
	r.Use(gin.Recovery())

	// Маршруты
	r.POST("/webhook/arcadia-pay", handleArcadiaPayWebhook)
	r.GET("/health", healthCheck)

	// Запуск сервера
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	
	log.Printf("Webhook service starting on port %s", port)
	r.Run(":" + port)
}

func handleArcadiaPayWebhook(c *gin.Context) {
	var payload WebhookPayload
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid JSON"})
		return
	}

	// Верификация подписи
	if !verifySignature(c.Request.Body, payload.Signature) {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid signature"})
		return
	}

	// Обработка события
	switch payload.Event {
	case "invoice.paid":
		handleInvoicePaid(payload)
	case "invoice.expired":
		handleInvoiceExpired(payload)
	case "invoice.cancelled":
		handleInvoiceCancelled(payload)
	default:
		log.Printf("Unknown event: %s", payload.Event)
	}

	c.JSON(http.StatusOK, gin.H{"status": "processed"})
}

func handleInvoicePaid(payload WebhookPayload) {
	log.Printf("Processing paid invoice: %s", payload.InvoiceID)
	
	// Обновление статуса баунти
	var bounty Bounty
	if err := db.Where("contract_address = ?", payload.Metadata["contract_address"]).First(&bounty).Error; err != nil {
		log.Printf("Bounty not found: %v", err)
		return
	}

	bounty.Status = "paid"
	bounty.TransactionHash = payload.Metadata["transaction_hash"].(string)
	bounty.UpdatedAt = time.Now()

	if err := db.Save(&bounty).Error; err != nil {
		log.Printf("Failed to update bounty: %v", err)
		return
	}

	// Отправка уведомления
	sendNotification(bounty)
}

func handleInvoiceExpired(payload WebhookPayload) {
	log.Printf("Processing expired invoice: %s", payload.InvoiceID)
	
	var bounty Bounty
	if err := db.Where("contract_address = ?", payload.Metadata["contract_address"]).First(&bounty).Error; err != nil {
		return
	}

	bounty.Status = "expired"
	bounty.UpdatedAt = time.Now()
	db.Save(&bounty)
}

func handleInvoiceCancelled(payload WebhookPayload) {
	log.Printf("Processing cancelled invoice: %s", payload.InvoiceID)
	
	var bounty Bounty
	if err := db.Where("contract_address = ?", payload.Metadata["contract_address"]).First(&bounty).Error; err != nil {
		return
	}

	bounty.Status = "cancelled"
	bounty.UpdatedAt = time.Now()
	db.Save(&bounty)
}

func verifySignature(body []byte, signature string) bool {
	secret := os.Getenv("WEBHOOK_SECRET")
	h := hmac.New(sha256.New, []byte(secret))
	h.Write(body)
	expectedSignature := hex.EncodeToString(h.Sum(nil))
	return hmac.Equal([]byte(signature), []byte(expectedSignature))
}

func sendNotification(bounty Bounty) {
	// Отправка уведомления в Telegram
	telegramToken := os.Getenv("TELEGRAM_BOT_TOKEN")
	chatID := os.Getenv("TELEGRAM_CHAT_ID")
	
	if telegramToken != "" && chatID != "" {
		message := fmt.Sprintf("🎉 Баунти оплачен!\nРепозиторий: %d\nIssue: %d\nСумма: %f %s",
			bounty.RepoID, bounty.IssueID, bounty.Amount, bounty.Currency)
		
		url := fmt.Sprintf("https://api.telegram.org/bot%s/sendMessage", telegramToken)
		payload := map[string]interface{}{
			"chat_id": chatID,
			"text":    message,
		}
		
		jsonData, _ := json.Marshal(payload)
		http.Post(url, "application/json", bytes.NewBuffer(jsonData))
	}
}

func healthCheck(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"status": "healthy"})
}
