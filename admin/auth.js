// auth.js
async function checkUserAuthentication(allowedRoles) {
	const token = localStorage.getItem('token');
	if (!token) {
			window.location.href = '/admin/login'; // Используем абсолютный путь
	} else {
			const response = await fetch('http://localhost:3000/dashboard', {
					method: 'GET',
					headers: {
							'Authorization': `Bearer ${token}`
					}
			});

			if (!response.ok) {
					localStorage.removeItem('token');
					window.location.href = '/admin/login'; // Используем абсолютный путь
			} else {
					const data = await response.json();
					// Проверка, что роль пользователя входит в разрешенные роли
					if (!allowedRoles.includes(data.status)) {
							window.location.href = '/admin/dashboard'; // Переход на страницу с ошибкой доступа
					}
			}
	}
}
