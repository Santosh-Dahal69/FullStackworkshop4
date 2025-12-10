const API_URL = 'http://localhost:3000/movies';

const movieListDiv = document.getElementById('movie-list');
const searchInput = document.getElementById('search-input');
const form = document.getElementById('add-movie-form');

let allMovies = []; // Stores full movie list

// Render Movie List (SAFE, no inline onclick)
function renderMovies(moviesToDisplay) {
    movieListDiv.innerHTML = '';

    if (moviesToDisplay.length === 0) {
        movieListDiv.innerHTML = '<p>No movies found matching your criteria.</p>';
        return;
    }

    moviesToDisplay.forEach(movie => {
        const movieElement = document.createElement('div');
        movieElement.classList.add('movie-item');

        const info = document.createElement('p');
        info.innerHTML = `<strong>${movie.title}</strong> (${movie.year}) - ${movie.genre}`;

        const editBtn = document.createElement('button');
        editBtn.textContent = 'Edit';
        editBtn.addEventListener('click', () => {
            editMoviePrompt(movie.id, movie.title, movie.year, movie.genre);
        });

        const delBtn = document.createElement('button');
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', () => {
            deleteMovie(movie.id);
        });

        movieElement.appendChild(info);
        movieElement.appendChild(editBtn);
        movieElement.appendChild(delBtn);

        movieListDiv.appendChild(movieElement);
    });
}

// Fetch All Movies (READ)
function fetchMovies() {
    fetch(API_URL)
        .then(response => response.json())
        .then(movies => {
            allMovies = movies;
            renderMovies(allMovies);
        })
        .catch(error => console.error('Error fetching movies:', error));
}

fetchMovies();

// SEARCH Feature
searchInput.addEventListener('input', function () {
    const searchTerm = searchInput.value.toLowerCase();

    const filtered = allMovies.filter(movie =>
        movie.title.toLowerCase().includes(searchTerm) ||
        movie.genre.toLowerCase().includes(searchTerm)
    );

    renderMovies(filtered);
});

// ADD Movie
form.addEventListener('submit', function (event) {
    event.preventDefault();

    const newMovie = {
        title: document.getElementById('title').value,
        genre: document.getElementById('genre').value,
        year: parseInt(document.getElementById('year').value)
    };

    fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMovie)
    })
        .then(response => response.json())
        .then(addedMovie => {
            allMovies.push(addedMovie); // update local memory
            renderMovies(allMovies);
            form.reset();
        })
        .catch(error => console.error('Error adding movie:', error));
});

// EDIT Movie Prompt
function editMoviePrompt(id, currentTitle, currentYear, currentGenre) {
    const newTitle = prompt('Enter new Title:', currentTitle);
    const newYear = prompt('Enter new Year:', currentYear);
    const newGenre = prompt('Enter new Genre:', currentGenre);

    if (!newTitle || !newYear || !newGenre) return;

    const updatedMovie = {
        id: id,
        title: newTitle,
        year: parseInt(newYear),
        genre: newGenre
    };

    updateMovie(id, updatedMovie);
}

// UPDATE Movie (PUT)
function updateMovie(movieId, updatedMovieData) {
    fetch(`${API_URL}/${movieId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedMovieData)
    })
        .then(response => response.json())
        .then(updatedMovie => {
            const index = allMovies.findIndex(m => m.id === movieId);
            if (index !== -1) {
                allMovies[index] = updatedMovie;
            }
            renderMovies(allMovies); // refresh UI
        })
        .catch(error => console.error('Error updating movie:', error));
}

// DELETE Movie
function deleteMovie(movieId) {
    fetch(`${API_URL}/${movieId}`, {
        method: 'DELETE'
    })
        .then(response => {
            if (!response.ok) throw new Error('Failed to delete movie');
            return response.json().catch(() => { }); // handle empty body from json-server
        })
        .then(() => {
            allMovies = allMovies.filter(movie => movie.id !== movieId);
            renderMovies(allMovies); // refresh display
        })
        .catch(error => console.error('Error deleting movie:', error));
}