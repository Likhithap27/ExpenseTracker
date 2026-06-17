package com.financetracker.dto;

public class CategoryDTO {

    private Long id;
    private String name;
    private String type;

    public CategoryDTO() {}

    public CategoryDTO(Long id, String name, String type) {
        this.id = id;
        this.name = name;
        this.type = type;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public static CategoryDTOBuilder builder() { return new CategoryDTOBuilder(); }

    public static class CategoryDTOBuilder {
        private Long id;
        private String name;
        private String type;

        public CategoryDTOBuilder id(Long id) { this.id = id; return this; }
        public CategoryDTOBuilder name(String name) { this.name = name; return this; }
        public CategoryDTOBuilder type(String type) { this.type = type; return this; }
        public CategoryDTO build() { return new CategoryDTO(id, name, type); }
    }
}
