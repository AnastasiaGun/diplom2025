document.getElementById('loginForm').addEventListener('submit', async function(event) {
	event.preventDefault(); // Предотвращаем перезагрузку страницы

	const login = document.getElementById('login').value;
	const password = document.getElementById('password').value;

	const response = await fetch('http://localhost:3000/login', {
			method: 'POST',
			headers: {
					'Content-Type': 'application/json',
			},
			body: JSON.stringify({
					login,
					password,
			}),
	});

	const messageDiv = document.getElementById('message');

	if (response.ok) {
    const data = await response.json();
    console.log('Токен:', data.token); // Добавьте это для отладки
    localStorage.setItem('token', data.token);
    localStorage.setItem('full_name', data.full_name); // Сохраняем full_name в localStorage
    messageDiv.innerHTML = `<p>Добро пожаловать, ${data.full_name}!</p>`;
    setTimeout(() => {
        console.log('Переход на dashboard.html'); // Добавьте это для отладки
        window.location.href = 'dashboard.html'; // Переход на страницу после авторизации
    }, 2000); // Задержка 2 секунды перед переходом
	} else {
			const errorText = await response.text();
			messageDiv.innerHTML = `<p style="color: red;">Ошибка авторизации: ${errorText}</p>`;
	}
});
