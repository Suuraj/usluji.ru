package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
	"usluji/internal/api"
	"usluji/internal/auth"
	"usluji/internal/config"
	"usluji/internal/database"
	"usluji/internal/handlers"
	"usluji/internal/middleware"
	"usluji/internal/repository"
	"usluji/internal/service"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("Failed to load config: %v", err)
	}

	db, err := database.NewPool(context.Background(), cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("Failed to initialize database: %v", err)
	}
	defer db.Close()

	tokenService := auth.NewTokenService(cfg.JWTSecret)
	userRepo := repository.NewPostgresUserRepository(db)
	orderRepo := repository.NewPostgresOrderRepository(db)
	responseRepo := repository.NewPostgresResponseRepository(db)

	authService := service.NewAuthService(userRepo, tokenService, cfg.TelegramClientID)
	orderService := service.NewOrderService(orderRepo)
	profileService := service.NewProfileService(userRepo, orderRepo)
	responseService := service.NewResponseService(responseRepo, orderRepo)

	server := handlers.NewServer(authService, orderService, profileService, responseService, repository.NewSavedOrders(db))

	r := gin.Default()

	r.Use(cors.New(cors.Config{
		AllowOrigins:     cfg.CORSOrigins,
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Authorization", "Content-Type"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	apiGroup := r.Group("/api")
	authMiddleware := middleware.AuthRequired(tokenService)
	api.RegisterHandlersWithOptions(apiGroup, server, api.GinServerOptions{
		Middlewares: []api.MiddlewareFunc{
			func(c *gin.Context) {
				switch c.Request.Method + " " + c.FullPath() {
				case "GET /api/auth/telegram", "POST /api/auth", "GET /api/orders", "POST /api/orders/lookup", "GET /api/profiles":
					return
				case "GET /api/orders/:id":
					if c.GetHeader("Authorization") == "" {
						return
					}
				}
				authMiddleware(c)
			},
		},
	})

	srv := &http.Server{
		Addr:    ":" + cfg.Port,
		Handler: r,
	}

	go func() {
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("Listen: %s\n", err)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := srv.Shutdown(ctx); err != nil {
		log.Fatal("Server Shutdown:", err)
	}
}
