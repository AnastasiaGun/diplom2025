document.addEventListener('DOMContentLoaded', function() {
	const tableContainer = document.getElementById('tableContainer');
	const customTable = document.getElementById('customTable');
	const additionalInfoContainer = document.getElementById('additionalInfoContainer');

	function createCellElement(cell, rowIndex, cellIndex) {
			const td = document.createElement('td');
			td.colSpan = cell.colSpan || 1;
			td.rowSpan = cell.rowSpan || 1;
			td.textContent = cell.value || '';
			return td;
	}


	function renderTable(tableData, additionalInfo) {
    console.log('renderTable called', tableData, additionalInfo);
    if (additionalInfo) {
        additionalInfoContainer.innerHTML = `<pre>${additionalInfo}</pre>`;
        console.log('additionalInfo:', additionalInfo)
    } else {
        additionalInfoContainer.innerHTML = '';
        console.log('additionalInfo: is empty')
    }
    const tableElement = document.createElement('table');
    tableElement.style.marginBottom = '20px';
    tableElement.style.borderSpacing = '0';
    tableElement.style.borderRadius = '.5em';
    tableElement.style.borderCollapse = 'collapse';
    tableElement.style.width = '100%';
    tableElement.style.marginTop = '20px';
    // tableElement.style.tableLayout = 'fixed';  Убрано tableLayout
    tableElement.style.whiteSpace = 'nowrap';
    tableData.rows.forEach((row, rowIndex) => {
        const tr = document.createElement('tr');
        row.cells.forEach((cell, cellIndex) => {
            const td = createCellElement(cell, rowIndex, cellIndex);
            td.style.border = '1px solid #ddd';
            td.style.padding = '3px';
            td.style.textAlign = 'center';
            td.style.userSelect = 'none';
            td.style.whiteSpace = 'normal';
            td.style.overflow = 'hidden';
            td.style.textOverflow = 'clip';
            td.style.fontSize = '14px';
            td.style.wordWrap = 'break-word';
            tr.appendChild(td);
        });
         tableElement.appendChild(tr);
    });
    return tableElement;
}

	const urlParams = new URLSearchParams(window.location.search);
	const tableName = urlParams.get('tableName');

	let fetchUrl = '/get-table';
	 if (tableName) {
			 fetchUrl += `?table_name=${tableName}`;
	 } else {
		 fetchUrl = '/get-visible-tables';
	 }
	 console.log('fetchUrl:', fetchUrl);
 fetch(fetchUrl)
		 .then(response => {
					console.log('Fetch response status:', response.status);
					return response.json()
		 })
		 .then(data => {
					console.log('Data from server:', data);
					if (data.success && data.tables) {
							customTable.innerHTML = '';
						data.tables.forEach(table => {
									try {
										const tableData = JSON.parse(table.table_data).tableData;
										const tableElement = renderTable(tableData, table.additional_info);
											customTable.appendChild(tableElement);
								} catch (error) {
											console.error('Ошибка при разборе JSON:', error);
											alert('Ошибка разбора JSON!');
								 }
							});
					} else if (data.success && data.table) {
							try {
								 const tableData = JSON.parse(data.table.table_data).tableData;
									const tableElement = renderTable(tableData, data.table.additional_info);
								 customTable.appendChild(tableElement)
						 } catch(error) {
								console.error('Ошибка при разборе JSON:', error);
								 alert('Ошибка разбора JSON!');
						}
				 }
				 else {
						 console.error('Ошибка при загрузке таблицы', data.error || 'Неизвестная ошибка');
							 alert('Ошибка загрузки таблицы! Проверьте консоль')
				 }
			})
			.catch(error => {
					 console.error('Ошибка при запросе таблицы', error);
					alert('Произошла ошибка при загрузке таблицы! Проверьте консоль')
			});
});