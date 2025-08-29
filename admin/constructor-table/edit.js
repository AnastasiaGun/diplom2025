document.addEventListener('DOMContentLoaded', function() {
	const tableContainer = document.getElementById('tableContainer');
	const customTableBody = document.querySelector('#customTable tbody');

	function createRowElement(table) {
			const tr = document.createElement('tr');

			const idTd = document.createElement('td');
			idTd.textContent = table.id;
			tr.appendChild(idTd);

			const nameTd = document.createElement('td');
			nameTd.textContent = table.table_name;
			tr.appendChild(nameTd);

			const editTd = document.createElement('td');
			const editLink = document.createElement('a');
			editLink.href = `/admin/constructor-table/edit-table.html?tableName=${table.table_name}`;
			editLink.textContent = 'Изменить';
			editTd.appendChild(editLink);
			tr.appendChild(editTd);

			return tr;
	}

	function renderTable(tables) {
			customTableBody.innerHTML = '';
			tables.forEach(table => {
					const tr = createRowElement(table);
					customTableBody.appendChild(tr);
			});
	}

	fetch('/get-all-tables')
			.then(response => {
					console.log('Fetch response status:', response.status);
					return response.json();
			})
			.then(data => {
					console.log('Data from server:', data);
					if (data.success) {
							renderTable(data.tables);
					} else {
							console.error('Ошибка при загрузке таблиц', data.error || 'Неизвестная ошибка');
							alert('Ошибка загрузки таблиц! Проверьте консоль');
					}
			})
			.catch(error => {
					console.error('Ошибка при запросе таблиц', error);
					alert('Произошла ошибка при загрузке таблиц! Проверьте консоль');
			});
});