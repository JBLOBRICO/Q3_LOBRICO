import { useState } from 'react'
import './App.css'

function App() {
  const [state, setState] = useState({
    todos: [],
    loading: false,
    newTitle: '',
    error: null
  });

  const apiUrl = 'https://localhost:7223/api/todo';

  const loadTodos = async () => {
    setState(s => ({ ...s, loading: true, error: null }));
    try {
      const response = await fetch(apiUrl);
      if (!response.ok) throw new Error('Failed to load. Is the backend running?');
      const data = await response.json();
      setState(s => ({ ...s, todos: data, loading: false }));
    } catch (err) {
      setState(s => ({ ...s, error: err.message, loading: false }));
    }
  };

  const handleTitleChange = (e) => {
    setState(s => ({ ...s, newTitle: e.target.value }));
  };

  const addTodo = async () => {
    if (!state.newTitle.trim()) return;
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: state.newTitle, isCompleted: false })
      });
      if (!response.ok) throw new Error('Failed to add');
      
      const newTodo = await response.json();
      setState(s => ({
        ...s,
        todos: [...s.todos, newTodo],
        newTitle: ''
      }));
    } catch (err) {
      setState(s => ({ ...s, error: err.message }));
    }
  };

  const deleteTodo = async (id) => {
    try {
      const response = await fetch(`${apiUrl}/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete');
      
      setState(s => ({
        ...s,
        todos: s.todos.filter(t => t.id !== id)
      }));
    } catch (err) {
      setState(s => ({ ...s, error: err.message }));
    }
  };

  const toggleComplete = async (todo) => {
    try {
      const updatedTodo = { ...todo, isCompleted: !todo.isCompleted };
      const response = await fetch(`${apiUrl}/${todo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedTodo)
      });
      if (!response.ok) throw new Error('Failed to update');
      
      setState(s => ({
        ...s,
        todos: s.todos.map(t => t.id === todo.id ? updatedTodo : t)
      }));
    } catch (err) {
      setState(s => ({ ...s, error: err.message }));
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: 'auto' }}>
      <h1>Todo Challenge App</h1>
      <button onClick={loadTodos} style={{ marginBottom: '20px', padding: '10px', fontSize: '16px' }}>
        Load Todos Manually
      </button>

      {state.error && <p style={{ color: 'red' }}>Error: {state.error}</p>}
      
      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        <input 
          type="text" 
          value={state.newTitle} 
          onChange={handleTitleChange}
          placeholder="New Todo Title" 
          style={{ flex: 1, padding: '10px' }}
        />
        <button onClick={addTodo} style={{ padding: '10px' }}>Add Todo</button>
      </div>

      {state.loading ? (
        <p>Loading...</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {state.todos.map(todo => (
            <li key={todo.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderBottom: '1px solid #ccc', alignItems: 'center' }}>
              <span 
                style={{ cursor: 'pointer', textDecoration: todo.isCompleted ? 'line-through' : 'none' }}
                onClick={() => toggleComplete(todo)}
              >
                {todo.isCompleted ? '✅' : '⏳'} {todo.title}
              </span>
              <button 
                onClick={() => deleteTodo(todo.id)}
                style={{ backgroundColor: '#ff4d4f', color: 'white', border: 'none', padding: '8px 12px', cursor: 'pointer', borderRadius: '4px' }}
              >
                Delete
              </button>
            </li>
          ))}
          {state.todos.length === 0 && !state.error && <p>No todos yet.</p>}
        </ul>
      )}
    </div>
  )
}

export default App
