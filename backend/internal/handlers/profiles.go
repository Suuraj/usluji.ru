package handlers

import (
	"errors"
	"net/http"
	"usluji/internal/api"
	"usluji/internal/catalog"
	"usluji/internal/repository"

	"github.com/gin-gonic/gin"
	openapi_types "github.com/oapi-codegen/runtime/types"
)

func (s *Server) GetProfile(c *gin.Context, id openapi_types.UUID, params api.GetProfileParams) {
	userID := c.MustGet("userID").(string)
	profileID := id.String()
	skipOrders := params.HideOrders != nil && *params.HideOrders

	resp, err := s.Profiles.GetProfile(c.Request.Context(), userID, profileID, skipOrders)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch profile"})
		return
	}

	c.JSON(http.StatusOK, resp)
}

func (s *Server) GetProfiles(c *gin.Context, params api.GetProfilesParams) {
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

	profiles, err := s.Profiles.ListProfiles(c.Request.Context(), lat, lng, radius, catalog.NewFilters(params.Q, params.Category, params.Sort, params.Min), page)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch profiles"})
		return
	}

	c.JSON(http.StatusOK, profiles)
}

func (s *Server) UpdateProfile(c *gin.Context) {
	userID := c.MustGet("userID").(string)

	var req api.UpdateProfileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid profile data"})
		return
	}

	if err := s.Profiles.UpdateProfile(c.Request.Context(), userID, req); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Update failed"})
		return
	}

	c.Status(http.StatusOK)
}
