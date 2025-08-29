// Получение данных пользователей с сервера
fetch('http://localhost:3000/api/users')
    .then(response => response.json())
    .then(users => {
        const tableBody = document.getElementById('usersTableBody');
        users.forEach(user => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${user.id}</td>
                <td>${user.full_name}</td>
                <td>${user.login}</td>
                <td>${user.status === 0 ? 'Неактивный' : user.status === 1 ? 'Секретарь' : 'Администратор'}</td>
                <td>
                    <button class="edit-btn" onclick="location.href='redact.html?id=${user.id}'">Редактировать</button>
                    <button class="delete-btn" onclick="deleteUser (${user.id})">Удалить</button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    })
    .catch(error => {
        console.error('Ошибка при получении пользователей:', error);
    });

// Функция для удаления пользователя
function deleteUser (id) {
    if (confirm(`Вы уверены, что хотите удалить пользователя с ID ${id}?`)) {
        fetch(`http://localhost:3000/api/users/${id}`, { method: 'DELETE' })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Ошибка при удалении пользователя');
                }
                location.reload(); // Перезагрузка страницы для обновления списка пользователей
            })
            .catch(error => {
                alert(error.message);
            });
    }
}

// Функция для загрузки данных пользователя для редактирования
function loadUserData() {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');

    if (id) {
        fetch(`http://localhost:3000/api/users/${id}`)
            .then(response => response.json())
            .then(user => {
                document.getElementById('user_id').value = user.id;
                document.getElementById('full_name').value = user.full_name;
                document.getElementById('status').value = user.status;
            })
            .catch(error => {
                console.error('Ошибка при получении данных пользователя:', error);
            });
    }
}

// Обработка отправки формы редактирования
document.getElementById('editUserForm').onsubmit = function(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const id = document.getElementById('user_id').value;

    fetch(`http://localhost:3000/api/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
            full_name: formData.get('full_name'),
            status: formData.get('status')
        }),
        headers: {
            'Content-Type': 'application/json'
        }
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Ошибка при обновлении пользователя');
        }
        alert('Данные пользователя обновлены успешно!');
        window.location.href = 'redact-user.html'; // Перенаправление на главную страницу
    })
    .catch(error => {
        alert(error.message);
    });
};

// Вызов функции загрузки данных пользователя при загрузке страницы редактирования
if (document.getElementById('editUserForm')) {
    loadUserData();
}
