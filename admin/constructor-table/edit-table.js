document.addEventListener('DOMContentLoaded', function() {
	const tableContainer = document.getElementById('tableContainer');
	const customTable = document.getElementById('customTable');
	let tableData = {
			rows: []
	};

 function createCellElement(cell, rowIndex, cellIndex) {
		 const td = document.createElement('td');
		 td.colSpan = cell.colSpan || 1;
		 td.rowSpan = cell.rowSpan || 1;

			if (cell.is_editable) {
					 const input = document.createElement('input');
					input.type = 'text';
					input.value = cell.value || '';
					input.addEventListener('input', () => {
						tableData.rows[rowIndex].cells[cellIndex].value = input.value;
						});
					td.appendChild(input);
			 } else {
						td.textContent = cell.value || '';
			 }
		 return td;
 }

 function renderTable() {
			customTable.innerHTML = '';
			 tableData.rows.forEach((row, rowIndex) => {
					const tr = document.createElement('tr');
					 row.cells.forEach((cell, cellIndex) => {
							const td = createCellElement(cell, rowIndex, cellIndex)
								tr.appendChild(td);
					 });
					 customTable.appendChild(tr);
			});
	}

	const urlParams = new URLSearchParams(window.location.search);
	const tableName = urlParams.get('tableName');

	fetch(`/get-table?table_name=${tableName}`)
			.then(response => {
					 console.log('Fetch response status:', response.status);
					 return response.json()
			})
			.then(data => {
					console.log('Data from server:', data);
					if(data.success) {
						tableData = JSON.parse(data.table.table_data).tableData;
						renderTable();
					} else {
							console.error('Ошибка при загрузке таблицы', data.error || 'Неизвестная ошибка');
							 alert('Ошибка загрузки таблицы! Проверьте консоль')
					}
			})
			.catch(error => {
					 console.error('Ошибка при запросе таблицы', error);
					 alert('Произошла ошибка при загрузке таблицы! Проверьте консоль')
			});

	const saveTableBtn = document.getElementById('saveTableBtn');

	saveTableBtn.addEventListener('click', () => {
    const table_jsonData = JSON.stringify({tableData});
     const table_table_jsonData = table_jsonData; // Обьявили переменную
        fetch('/update-table', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ table_name: tableName, table_table_jsonData }),
        })
        .then(response => {
            console.log('Fetch response status:', response.status);
            return response.json();
        })
        .then(data => {
            console.log('Data from server:', data);
            if(data.success) {
                alert('Таблица обновлена успешно!');
            } else {
                console.error('Ошибка при обновлении таблицы', data.error || 'Неизвестная ошибка');
                alert('Ошибка сохранения таблицы! Проверьте консоль')
            }
        })
        .catch(error => {
              console.error('Ошибка при запросе обновления данных', error);
               alert('Произошла ошибка! Проверьте консоль')
        });
    });


});