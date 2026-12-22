package config

import "testing"

func setRequiredConfig(t *testing.T) {
	t.Helper()
	t.Setenv("DATABASE_URL", "postgres://localhost/test")
	t.Setenv("JWT_SECRET", "test-secret")
}

func TestTelegramClientID(t *testing.T) {
	setRequiredConfig(t)
	t.Setenv("BOT_TOKEN", "123:example")
	t.Setenv("TELEGRAM_CLIENT_ID", "")
	cfg, err := Load()
	if err != nil || cfg.TelegramClientID != "123" {
		t.Fatal("expected bot ID fallback")
	}
	t.Setenv("TELEGRAM_CLIENT_ID", "456")
	cfg, err = Load()
	if err != nil || cfg.TelegramClientID != "456" {
		t.Fatal("expected configured client ID")
	}
	t.Setenv("TELEGRAM_CLIENT_ID", "dev")
	if _, err = Load(); err == nil {
		t.Fatal("client ID must be numeric")
	}
}
