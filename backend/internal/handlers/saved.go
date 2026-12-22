package handlers

import (
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"net/http"
	"usluji/internal/api"
)

func (s *Server) GetSavedOrders(c *gin.Context) {
	ids, err := s.Saved.List(c.Request.Context(), c.MustGet("userID").(string))
	savedResult(c, ids, err)
}

func (s *Server) SaveOrders(c *gin.Context) {
	var input api.SavedOrderIds
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, 1<<20)
	if err := c.ShouldBindJSON(&input); err != nil || len(input) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid order IDs"})
		return
	}
	ids, err := s.Saved.Add(c.Request.Context(), c.MustGet("userID").(string), input)
	savedResult(c, ids, err)
}

func savedResult(c *gin.Context, ids api.SavedOrderIds, err error) {
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to sync bookmarks"})
		return
	}
	if ids == nil {
		ids = api.SavedOrderIds{}
	}
	c.JSON(http.StatusOK, ids)
}

func (s *Server) RemoveSavedOrder(c *gin.Context, id uuid.UUID) {
	if err := s.Saved.Remove(c.Request.Context(), c.MustGet("userID").(string), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to remove bookmark"})
		return
	}
	c.Status(http.StatusNoContent)
}
