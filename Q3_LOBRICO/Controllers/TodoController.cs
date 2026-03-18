using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.Sqlite;
using System.Collections.Generic;

namespace Q3_LOBRICO.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TodoController : ControllerBase
{
    private readonly string _connectionString = "Data Source=todos.db";

    [HttpGet]
    public IActionResult GetTodos()
    {
        var todos = new List<TodoItem>();

        using (var connection = new SqliteConnection(_connectionString))
        {
            connection.Open();
            var command = connection.CreateCommand();
            command.CommandText = "SELECT Id, Title, IsCompleted FROM Todos";

            using (var reader = command.ExecuteReader())
            {
                while (reader.Read())
                {
                    todos.Add(new TodoItem
                    {
                        Id = reader.GetInt32(0),
                        Title = reader.GetString(1),
                        IsCompleted = reader.GetBoolean(2)
                    });
                }
            }
        }

        return Ok(todos);
    }

    [HttpPost]
    public IActionResult CreateTodo([FromBody] TodoItem todo)
    {
        if (string.IsNullOrWhiteSpace(todo.Title))
        {
            return BadRequest("Title is required.");
        }

        using (var connection = new SqliteConnection(_connectionString))
        {
            connection.Open();
            var command = connection.CreateCommand();
            
            // Using parameterized query to prevent SQL injection
            command.CommandText = @"
                INSERT INTO Todos (Title, IsCompleted) 
                VALUES ($title, $isCompleted);
                SELECT last_insert_rowid();
            ";
            command.Parameters.AddWithValue("$title", todo.Title);
            command.Parameters.AddWithValue("$isCompleted", todo.IsCompleted);

            var id = (long?)command.ExecuteScalar();
            if (id.HasValue)
            {
                todo.Id = (int)id.Value;
            }
        }

        return CreatedAtAction(nameof(GetTodos), new { id = todo.Id }, todo);
    }

    [HttpPut("{id}")]
    public IActionResult UpdateTodo(int id, [FromBody] TodoItem todo)
    {
        if (id != todo.Id)
        {
            return BadRequest("ID mismatch.");
        }

        using (var connection = new SqliteConnection(_connectionString))
        {
            connection.Open();
            var command = connection.CreateCommand();
            
            command.CommandText = @"
                UPDATE Todos 
                SET Title = $title, IsCompleted = $isCompleted 
                WHERE Id = $id
            ";
            command.Parameters.AddWithValue("$title", todo.Title);
            command.Parameters.AddWithValue("$isCompleted", todo.IsCompleted);
            command.Parameters.AddWithValue("$id", id);

            var rowsAffected = command.ExecuteNonQuery();
            if (rowsAffected == 0)
            {
                return NotFound();
            }
        }

        return NoContent();
    }

    [HttpDelete("{id}")]
    public IActionResult DeleteTodo(int id)
    {
        using (var connection = new SqliteConnection(_connectionString))
        {
            connection.Open();
            var command = connection.CreateCommand();
            
            command.CommandText = "DELETE FROM Todos WHERE Id = $id";
            command.Parameters.AddWithValue("$id", id);

            var rowsAffected = command.ExecuteNonQuery();
            if (rowsAffected == 0)
            {
                return NotFound();
            }
        }

        return NoContent();
    }
}

public class TodoItem
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public bool IsCompleted { get; set; }
}
