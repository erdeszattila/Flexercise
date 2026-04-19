using Microsoft.AspNetCore.Authorization.Infrastructure;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.SetIsOriginAllowed(origin => new Uri(origin).IsLoopback)
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});
builder.Services.AddDbContext<ApplicationDbContext>();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors();

app.MapGet("/api/products", (ApplicationDbContext context) =>
{
    return context.Products.ToList();
})
.WithName("GetProducts")
.WithOpenApi();

app.MapPost("/api/products", async (ApplicationDbContext context, ProductDTO productDTO) =>
{
    try
    {
        var newProduct = new Product()
        {
            Name = productDTO.Name,
            ProductType = productDTO.ProductType,
            Description = productDTO.Description,
            Created = DateTime.Now,
            Status = productDTO.Status,
            ModifiedTime = DateTime.Now,
            LastUpdate = string.Empty,
        };
        
        context.Products.Add(newProduct);
        await context.SaveChangesAsync();

        return Results.Created($"/api/products/{newProduct.Id}", newProduct);   
    } 
    catch
    {
        return Results.Problem();    
    }
});

app.MapPut("/api/products/{id}", async (ApplicationDbContext context, int id, ProductDTO newProductDTO) =>
{
    var product = await context.Products.FindAsync(id);
    if(product == null)
    {
        return Results.NotFound();
    }
    
    var updatedProduct = new Product()
    {
        Id = id,
        Name = newProductDTO.Name,
        ProductType = newProductDTO.ProductType,
        Description = newProductDTO.Description,
        Created = product.Created,
        Status = newProductDTO.Status,
        ModifiedTime = DateTime.Now,
        LastUpdate = product.ToString()
    };

    context.Entry(product).CurrentValues.SetValues(updatedProduct);
    await context.SaveChangesAsync();

    return Results.Ok();
});

app.MapDelete("/api/products/{id}", async (ApplicationDbContext context, int id) =>
{
    var product = await context.Products.FindAsync(id);
    if(product == null)
    {
        return Results.NotFound();
    }

    context.Products.Remove(product);
    await context.SaveChangesAsync();

    return Results.NoContent();
});

app.Run();

class ProductDTO
{
    public required string Name { get; set; }
    public ProductType ProductType { get; set; }
    public string? Description { get; set; }
    public ProductStatus Status { get; set; }
}