package handlers

import (
	"net/http"
	"usluji/internal/repository"
	"usluji/internal/service"

	"github.com/gin-gonic/gin"
)

type Server struct {
	Saved     *repository.SavedOrders
	Auth      *service.AuthService
	Orders    *service.OrderService
	Profiles  *service.ProfileService
	Responses *service.ResponseService
}

func NewServer(
	auth *service.AuthService,
	orders *service.OrderService,
	profiles *service.ProfileService,
	responses *service.ResponseService,
	saved *repository.SavedOrders,
) *Server {
	return &Server{
		Saved:     saved,
		Auth:      auth,
		Orders:    orders,
		Profiles:  profiles,
		Responses: responses,
	}
}

func pageNumber(c *gin.Context, page *int) (int, bool) {
	if page == nil {
		return 1, true
	}
	if *page < 1 || *page > 1_000_000 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid page"})
		return 0, false
	}
	return *page, true
}
