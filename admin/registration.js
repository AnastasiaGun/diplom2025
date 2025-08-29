document.getElementById('registrationForm').addEventListener('submit', async function(event) {
	event.preventDefault(); // Предотвращаем перезагрузку страницы

	const full_name = document.getElementById('full_name').value;
	const login = document.getElementById('login').value;
	const password = document.getElementById('password').value;
	const confirm_password = document.getElementById('confirm_password').value;

	// Проверка совпадения паролей
	if (password !== confirm_password) {
			document.getElementById('message').innerHTML = `<p style="color: red;">Пароли не совпадают.</p>`;
			return;
	}

	const response = await fetch('http://localhost:3000/register', {
			method: 'POST',
			headers: {
					'Content-Type': 'application/json',
			},
			body: JSON.stringify({
					full_name,
					login,
					password,
			}),
	});

	const messageDiv = document.getElementById('message');

	if (response.ok) {
			const data = await response.json();
			messageDiv.innerHTML = `<p>Регистрация успешна! Перенаправление на страницу авторизации...</p>`;
			setTimeout(() => {
					window.location.href = 'login.html'; // Переход на страницу авторизации
			}, 2000); // Задержка 2 секунды перед переходом
	} else {
			const errorText = await response.text();
			messageDiv.innerHTML = `<p style="color: red;">Ошибка регистрации: ${errorText}</p>`;
	}
});
