document.addEventListener('DOMContentLoaded', function() {
	const tableContainer = document.getElementById('tableContainer');
	const customTableBody = document.querySelector('#customTable tbody');
	const createNewTableBtn = document.getElementById('createNewTableBtn');

	function createRowElement(table) {
			const tr = document.createElement('tr');

			const idTd = document.createElement('td');
			idTd.textContent = table.id;
			tr.appendChild(idTd);

			const nameTd = document.createElement('td');
			nameTd.textContent = table.table_name;
			tr.appendChild(nameTd);
        
      // Добавляем столбец для флажка видимости
        const visibilityTd = document.createElement('td');
        const visibilityCheckbox = document.createElement('input');
        visibilityCheckbox.type = 'checkbox';
       visibilityCheckbox.checked = table.is_visible; // Устанавливаем начальное состояние флажка из данных таблицы

        console.log('createRowElement - table data:', table); // Добавляем лог для данных таблицы

        visibilityCheckbox.addEventListener('change', () => {
            updateTableVisibility(table.table_name, visibilityCheckbox.checked); // Вызываем функцию для обновления видимости
        });
        visibilityTd.appendChild(visibilityCheckbox);
        tr.appendChild(visibilityTd);


			const editTd = document.createElement('td');
			const editLink = document.createElement('a');
			editLink.href = `/admin/constructor-table/constructor-table.html?tableName=${table.table_name}&edit=true`;
			editLink.textContent = 'Изменить';
			editTd.appendChild(editLink);
			tr.appendChild(editTd);

			const deleteTd = document.createElement('td');
			const deleteBtn = document.createElement('button');
			deleteBtn.textContent = 'Удалить';
			deleteBtn.addEventListener('click', () => {
					if (confirm(`Вы уверены, что хотите удалить таблицу "${table.table_name}"?`)) {
							deleteTable(table.table_name, tr);
					}
			});
			deleteTd.appendChild(deleteBtn);
			tr.appendChild(deleteTd);

			return tr;
	}


	function renderTable(tables) {
            console.log('renderTable - all tables data:', tables); // Добавляем лог для всех данных таблиц
			customTableBody.innerHTML = '';
			tables.forEach(table => {
					const tr = createRowElement(table);
					customTableBody.appendChild(tr);
			});
	}

  // Функция для обновления видимости таблицы
  function updateTableVisibility(tableName, isVisible) {
    fetch('/update-table-visibility', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ table_name: tableName, is_visible: isVisible }),
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    console.log(`Видимость таблицы "${tableName}" обновлена.`);
                } else {
                   console.error('Ошибка при обновлении видимости таблицы:', data.error || 'Неизвестная ошибка');
                   alert('Ошибка при обновлении видимости таблицы! Проверьте консоль.');
                }
            })
            .catch(error => {
                console.error('Ошибка при обновлении видимости таблицы:', error);
                alert('Произошла ошибка при обновлении видимости таблицы! Проверьте консоль.');
            });
    }

	function deleteTable(tableName, rowElement) {
			fetch('/delete-table', {
					method: 'POST',
					headers: {
							'Content-Type': 'application/json',
					},
					body: JSON.stringify({ table_name: tableName }),
			})
					.then(response => response.json())
					.then(data => {
							if (data.success) {
									alert(`Таблица "${tableName}" удалена.`);
									rowElement.remove();
							} else {
									console.error('Ошибка при удалении таблицы:', data.error || 'Неизвестная ошибка');
									alert('Ошибка удаления таблицы! Проверьте консоль.');
							}
					})
					.catch(error => {
							console.error('Ошибка при удалении таблицы:', error);
							alert('Произошла ошибка при удалении таблицы! Проверьте консоль.');
					});
	}

	fetch('/get-all-tables')
			.then(response => response.json())
			.then(data => {
					if (data.success) {
              console.log('fetch - data from server:', data); // Добавляем лог для данных с сервера
							renderTable(data.tables);
					} else {
							console.error('Ошибка при загрузке таблиц:', data.error || 'Неизвестная ошибка');
							alert('Ошибка загрузки таблиц! Проверьте консоль.');
					}
			})
			.catch(error => {
					console.error('Ошибка при загрузке таблиц:', error);
					alert('Ошибка загрузки таблиц! Проверьте консоль.');
			});
	
	createNewTableBtn.addEventListener('click', () => {
			 window.location.href = '/admin/constructor-table/constructor-table.html';
	});
});