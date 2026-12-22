package config

import (
	"errors"
	"os"
	"strconv"
	"strings"
)

type Config struct {
	TelegramClientID string
	DatabaseURL      string
	JWTSecret        []byte
	CORSOrigins      []string
	Port             string
}

func Load() (*Config, error) {
	clientID := strings.TrimSpace(os.Getenv("TELEGRAM_CLIENT_ID"))
	if clientID == "" {
		token := os.Getenv("BOT_TOKEN")
		if token == "dev" {
			clientID = "dev"
		} else if prefix, _, ok := strings.Cut(token, ":"); ok {
			clientID = prefix
		}
	}
	if clientID != "dev" || os.Getenv("BOT_TOKEN") != "dev" {
		id, err := strconv.ParseUint(clientID, 10, 63)
		if err != nil || id == 0 {
			return nil, errors.New("numeric TELEGRAM_CLIENT_ID required")
		}
	}

	corsOrigins := []string{"https://usluji.ru"}
	if raw := os.Getenv("CORS_ORIGINS"); raw != "" {
		parts := strings.Split(raw, ",")
		corsOrigins = make([]string, 0, len(parts))
		for _, p := range parts {
			if trimmed := strings.TrimSpace(p); trimmed != "" {
				corsOrigins = append(corsOrigins, trimmed)
			}
		}
	}

	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		return nil, errors.New("DATABASE_URL environment variable is not set")
	}

	jwtSecret := os.Getenv("JWT_SECRET")
	if jwtSecret == "" {
		return nil, errors.New("JWT_SECRET environment variable is not set")
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	return &Config{
		TelegramClientID: clientID,
		CORSOrigins:      corsOrigins,
		DatabaseURL:      dsn,
		JWTSecret:        []byte(jwtSecret),
		Port:             port,
	}, nil
}
