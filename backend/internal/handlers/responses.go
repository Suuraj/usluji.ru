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

	responseCreated(c, s.Responses.CreateApply(c.Request.Context(), orderID, userID))
}

func (s *Server) DeleteResponse(c *gin.Context, id openapi_types.UUID) {
	userID := c.MustGet("userID").(string)

	if err := s.Responses.DeleteResponse(c.Request.Context(), id.String(), userID); err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "Запись недоступна или её статус уже изменился."})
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

	responseCreated(c, s.Responses.CreateOffer(c.Request.Context(), userID, toUserID, req.OrderId.String()))
}

func responseCreated(c *gin.Context, err error) {
	switch {
	case err == nil:
		c.Status(http.StatusCreated)
	case errors.Is(err, repository.ErrDuplicateResponse):
		c.JSON(http.StatusConflict, gin.H{"error": "По этому заказу уже есть отклик или предложение для этого пользователя."})
	case errors.Is(err, repository.ErrForbidden):
		c.JSON(http.StatusForbidden, gin.H{"error": "Нельзя отправить предложение или отклик по этому заказу."})
	case errors.Is(err, repository.ErrNotFound):
		c.JSON(http.StatusNotFound, gin.H{"error": "Заказ или профиль недоступен."})
	default:
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Не удалось отправить запрос."})
	}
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
			c.JSON(http.StatusNotFound, gin.H{"error": "Запись недоступна или её статус уже изменился."})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Update failed"})
		return
	}

	c.Status(http.StatusOK)
}

func (s *Server) GetActivityCounts(c *gin.Context) {
	counts, err := s.Responses.ActivityCounts(c.Request.Context(), c.MustGet("userID").(string))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Query failed"})
		return
	}
	c.JSON(http.StatusOK, counts)
}

func (s *Server) GetMyOffers(c *gin.Context, params api.GetMyOffersParams) {
	s.listMyResponses(c, api.Offer, params.Page)
}

func (s *Server) GetMyResponses(c *gin.Context, params api.GetMyResponsesParams) {
	s.listMyResponses(c, api.Apply, params.Page)
}

func (s *Server) listMyResponses(c *gin.Context, kind api.ResponseType, page *int) {
	if _, ok := pageNumber(c, page); !ok {
		return
	}
	responses, err := s.Responses.ListMyResponses(c.Request.Context(), c.MustGet("userID").(string), kind, page)
	responseList(c, responses, err)
}

func (s *Server) GetMySentOffers(c *gin.Context, params api.GetMySentOffersParams) {
	page, ok := pageNumber(c, params.Page)
	if !ok {
		return
	}
	offers, err := s.Responses.ListSentOffers(c.Request.Context(), c.MustGet("userID").(string), page)
	responseList(c, offers, err)
}

func (s *Server) GetOrderResponses(c *gin.Context, id openapi_types.UUID) {
	userID := c.MustGet("userID").(string)
	orderID := id.String()

	responses, err := s.Responses.ListOrderResponses(c.Request.Context(), userID, orderID)
	responseList(c, responses, err)
}

func responseList(c *gin.Context, responses []api.Response, err error) {
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Query failed"})
		return
	}

	c.JSON(http.StatusOK, responses)
}
