package handlers

import (
	"errors"
	"net/http"
	"usluji/internal/api"
	"usluji/internal/service"

	"github.com/gin-gonic/gin"
)

func (s *Server) AuthenticateTelegram(c *gin.Context) {
	var data api.TelegramAuthRequest
	if err := c.ShouldBindJSON(&data); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid auth data"})
		return
	}

	resp, err := s.Auth.AuthenticateTelegram(c.Request.Context(), data)
	if err != nil {
		if errors.Is(err, service.ErrUnauthorized) {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Security hash mismatch"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Authentication failed"})
		return
	}

	c.JSON(http.StatusOK, resp)
}
