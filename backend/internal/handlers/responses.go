package handlers

import (
	"errors"
	"net/http"
	"usluji/internal/api"
	"usluji/internal/repository"
	"usluji/internal/service"

	"github.com/gin-gonic/gin"
	openapi_types "github.com/oapi-codegen/runtime/types"
)

func (s *Server) RespondToOrder(c *gin.Context, id openapi_types.UUID) {
	userID := c.MustGet("userID").(string)
	orderID := id.String()

	if err := s.Responses.CreateApply(c.Request.Context(), orderID, userID); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to respond"})
		return
	}

	c.Status(http.StatusCreated)
}

func (s *Server) DeleteResponse(c *gin.Context, id openapi_types.UUID) {
	userID := c.MustGet("userID").(string)

	if err := s.Responses.DeleteResponse(c.Request.Context(), id.String(), userID); err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "Response not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Delete failed"})
		return
	}

	c.Status(http.StatusNoContent)
}

func (s *Server) OfferToUser(c *gin.Context, id openapi_types.UUID) {
	userID := c.MustGet("userID").(string)
	toUserID := id.String()

	var req api.OfferToUserRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Order ID required"})
		return
	}

	if err := s.Responses.CreateOffer(c.Request.Context(), userID, toUserID, req.OrderId.String()); err != nil {
		if errors.Is(err, service.ErrForbidden) {
			c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to offer"})
		return
	}

	c.Status(http.StatusCreated)
}

func (s *Server) UpdateResponseStatus(c *gin.Context, id openapi_types.UUID) {
	userID := c.MustGet("userID").(string)
	respID := id.String()

	var req api.UpdateResponseStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid status"})
		return
	}

	if err := s.Responses.UpdateStatus(c.Request.Context(), respID, userID, req.Status); err != nil {
		if errors.Is(err, service.ErrInvalidStatus) {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid status"})
			return
		}
		if errors.Is(err, repository.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "Response not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Update failed"})
		return
	}

	c.Status(http.StatusOK)
}

func (s *Server) GetMyOffers(c *gin.Context) {
	userID := c.MustGet("userID").(string)

	responses, err := s.Responses.ListMyOffers(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Query failed"})
		return
	}

	c.JSON(http.StatusOK, responses)
}

func (s *Server) GetMyResponses(c *gin.Context) {
	userID := c.MustGet("userID").(string)

	responses, err := s.Responses.ListMyResponses(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Query failed"})
		return
	}

	c.JSON(http.StatusOK, responses)
}

func (s *Server) GetOrderResponses(c *gin.Context, id openapi_types.UUID) {
	userID := c.MustGet("userID").(string)
	orderID := id.String()

	responses, err := s.Responses.ListOrderResponses(c.Request.Context(), userID, orderID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Query failed"})
		return
	}

	c.JSON(http.StatusOK, responses)
}
