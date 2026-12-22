package handlers

import (
	"errors"
	"net/http"
	"usluji/internal/api"
	"usluji/internal/service"

	"github.com/gin-gonic/gin"
)

func (s *Server) AuthenticateTelegram(c *gin.Context) {
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, 32<<10)
	var data api.TelegramAuthRequest
	if err := c.ShouldBindJSON(&data); err != nil || data.IdToken == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid auth data"})
		return
	}

	resp, err := s.Auth.AuthenticateTelegram(c.Request.Context(), data)
	if err != nil {
		if errors.Is(err, service.ErrUnauthorized) {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Не удалось подтвердить вход через Telegram"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Authentication failed"})
		return
	}

	c.JSON(http.StatusOK, resp)
}

func (s *Server) StartTelegramLogin(c *gin.Context) {
	c.Header("Cache-Control", "no-store")
	login, ok := s.Auth.StartLogin()
	if !ok {
		c.Status(http.StatusServiceUnavailable)
		return
	}
	c.JSON(http.StatusOK, login)
}
