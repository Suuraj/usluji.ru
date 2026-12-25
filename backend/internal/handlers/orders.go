package handlers

import (
	"errors"
	"net/http"
	"strings"
	"unicode/utf8"
	"usluji/internal/api"
	"usluji/internal/catalog"
	"usluji/internal/repository"

	"github.com/gin-gonic/gin"
	openapi_types "github.com/oapi-codegen/runtime/types"
)

func readOrderInput(c *gin.Context) (api.OrderInput, bool) {
	var req api.OrderInput
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Некорректные данные заказа."})
		return req, false
	}

	req.Title = strings.TrimSpace(req.Title)
	req.Description = strings.TrimSpace(req.Description)
	if req.Address != nil {
		address := strings.TrimSpace(*req.Address)
		req.Address = nil
		if address != "" {
			req.Address = &address
		}
	}
	if req.Title == "" || utf8.RuneCountInString(req.Title) > 100 ||
		req.Description == "" || utf8.RuneCountInString(req.Description) > 3000 ||
		req.Address != nil && utf8.RuneCountInString(*req.Address) > 200 ||
		req.Price != nil && *req.Price <= 0 ||
		(req.Lat == nil) != (req.Lng == nil) ||
		req.Lat != nil && (*req.Lat < -90 || *req.Lat > 90) ||
		req.Lng != nil && (*req.Lng < -180 || *req.Lng > 180) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Проверьте поля заказа и точку на карте."})
		return req, false
	}
	return req, true
}

func (s *Server) CreateOrder(c *gin.Context) {
	userID := c.MustGet("userID").(string)
	req, ok := readOrderInput(c)
	if !ok {
		return
	}

	orderID, err := s.Orders.CreateOrder(c.Request.Context(), userID, req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save order"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"id": orderID})
}

func (s *Server) UpdateOrder(c *gin.Context, id openapi_types.UUID) {
	userID := c.MustGet("userID").(string)
	req, ok := readOrderInput(c)
	if !ok {
		return
	}

	err := s.Orders.UpdateOrder(c.Request.Context(), userID, id.String(), req)
	switch {
	case errors.Is(err, repository.ErrNotFound):
		c.JSON(http.StatusNotFound, gin.H{"error": "Заказ недоступен для редактирования."})
	case err != nil:
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Не удалось сохранить изменения. Попробуйте ещё раз."})
	default:
		c.Status(http.StatusNoContent)
	}
}

func (s *Server) GetOrder(c *gin.Context, id openapi_types.UUID) {
	userID, _ := c.Get("userID")
	viewerID, _ := userID.(string)
	orderID := id.String()

	o, err := s.Orders.GetOrderByID(c.Request.Context(), viewerID, orderID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "Order not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch order"})
		return
	}

	c.JSON(http.StatusOK, o)
}

func (s *Server) GetOrders(c *gin.Context, params api.GetOrdersParams) {
	lat := 55.75
	if params.Lat != nil {
		lat = *params.Lat
	}
	lng := 37.61
	if params.Lng != nil {
		lng = *params.Lng
	}
	radius := 50000.0
	if params.Radius != nil {
		radius = *params.Radius
	}
	page, ok := pageNumber(c, params.Page)
	if !ok {
		return
	}

	orders, err := s.Orders.ListOrders(c.Request.Context(), lat, lng, radius, catalog.NewFilters(params.Q, params.Category, params.Sort, params.Min), page)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch orders"})
		return
	}

	c.JSON(http.StatusOK, orders)
}

func (s *Server) GetUserOrders(c *gin.Context, userID openapi_types.UUID, params api.GetUserOrdersParams) {
	page, ok := pageNumber(c, params.Page)
	if !ok {
		return
	}

	orders, err := s.Orders.ListOrdersByUserID(c.Request.Context(), userID.String(), page)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch orders"})
		return
	}

	c.JSON(http.StatusOK, orders)
}

func (s *Server) LookupOrders(c *gin.Context) {
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, 2048)
	var ids api.LookupOrdersJSONRequestBody
	if err := c.ShouldBindJSON(&ids); err != nil || len(ids) == 0 || len(ids) > 20 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Expected 1 to 20 order IDs"})
		return
	}
	cards, err := s.Orders.LookupOrders(c.Request.Context(), ids)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load order cards"})
		return
	}
	c.JSON(http.StatusOK, cards)
}
