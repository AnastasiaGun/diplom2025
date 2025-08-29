document.addEventListener('DOMContentLoaded', () => {
	const tableContainer = document.getElementById('tableContainer');
	const customTable = document.getElementById('customTable');
	const addRowBtn = document.getElementById('addRowBtn');
	const removeRowBtn = document.getElementById('removeRowBtn');
	const addColBtn = document.getElementById('addColBtn');
	const removeColBtn = document.getElementById('removeColBtn');
	const saveTableBtn = document.getElementById('saveTableBtn');
	const mergeCellsBtn = document.getElementById('mergeCellsBtn');
	const splitCellBtn = document.getElementById('splitCellBtn');
	const tableNameInput = document.getElementById('tableNameInput');
	let tableData = {
			rows: []
	};
	let selectedRowIndex = -1;
	let selectedColIndex = -1;
	let isDragging = false;
	let startCell = null;
	let selectedCells = [];
	let numberOfColumns = 4;
	 const additionalInfoInput = document.getElementById('additionalInfoInput');
	const urlParams = new URLSearchParams(window.location.search);
	const tableName = urlParams.get('tableName');
	const editMode = urlParams.get('edit') === 'true';

	 function createCellElement(cell, rowIndex, cellIndex) {
			const td = document.createElement('td');
			td.colSpan = cell.colSpan || 1;
			td.rowSpan = cell.rowSpan || 1;
			const input = document.createElement('input');
			input.type = 'text';
			input.value = cell.value || '';
			input.addEventListener('input', () => {
					tableData.rows[rowIndex].cells[cellIndex].value = input.value;
			});
			td.appendChild(input);
			td.addEventListener('click', (event) => {
				 event.preventDefault();
					selectCell(rowIndex, cellIndex);
			});
			return td;
	}

	function renderTable() {
    customTable.innerHTML = '';
    tableData.rows.forEach((row, rowIndex) => {
        const tr = document.createElement('tr');
        row.cells.forEach((cell, cellIndex) => {
            const td = createCellElement(cell, rowIndex, cellIndex);
            tr.appendChild(td);
        });
        customTable.appendChild(tr);
    });
    // Обновляем стили после рендеринга таблицы
    updateTableStyles();
}

function updateTableStyles() {
	const table = document.querySelector('#tableContainer > #customTable');
 if (table) {
			table.style.borderSpacing = '0';
		 table.style.borderCollapse = 'collapse';
 
		 const cells = table.querySelectorAll('th, td');
			 cells.forEach(cell => {
						 cell.style.border = '1px solid #ddd';
						 cell.style.padding = '3px';
					 cell.style.textAlign = 'left';
					 cell.style.userSelect = 'none';
					 cell.style.whiteSpace = 'nowrap';
						cell.style.overflow = 'hidden';
						 cell.style.textOverflow = 'ellipsis';
				 
				const input = cell.querySelector('input');
			if(input) {
					input.style.fontSize = '10px';
		 }
			});

		 const headers = table.querySelectorAll('th');
	 headers.forEach(header => {
				 header.style.backgroundColor = '#f2f2f2';
				header.style.textAlign = 'center';
			});

	 const rows = table.querySelectorAll('tr:nth-child(even)');
	rows.forEach(row => {
				row.style.backgroundColor = '#f9f9f9';
				});
}
}

	function selectCell(rowIndex, cellIndex) {
			const cell = customTable.rows[rowIndex]?.cells[cellIndex];
			if (!cell) return;

			const cellData = { rowIndex, cellIndex };
			if (selectedCells.some(c => c.rowIndex === rowIndex && c.cellIndex === cellIndex)) {
					selectedCells = selectedCells.filter(c => !(c.rowIndex === rowIndex && c.cellIndex === cellIndex));
					cell.classList.remove('selected-cell');
			} else {
					selectedCells.push(cellData);
					selectedRowIndex = rowIndex;
					selectedColIndex = cellIndex;
					cell.classList.add('selected-cell');
			}
	}

	tableContainer.addEventListener('mousedown', (event) => {
			if (event.target.tagName === 'INPUT') return;
				isDragging = true;
				const td = event.target.closest('td');
				 if (!td) return;
				const rowIndex = td.parentElement.rowIndex;
				const cellIndex = td.cellIndex;
				startCell = { rowIndex, cellIndex };
				 selectCell(rowIndex, cellIndex);
	});

	tableContainer.addEventListener('mousemove', (event) => {
		 if (!isDragging) return;
		 if (event.target.tagName === 'INPUT') return;
				const td = event.target.closest('td');
					if (!td) return;
			const rowIndex = td.parentElement.rowIndex;
			const cellIndex = td.cellIndex;
			selectCell(rowIndex, cellIndex)
	});

	tableContainer.addEventListener('mouseup', () => {
					isDragging = false;
					startCell = null;
	});



	function calculateMaxColumns() {
			let maxColumns = 0;
			 if(tableData.rows.length === 0) {
				return 4;
			 }
			tableData.rows.forEach(row => {
					let cols = 0;
					row.cells.forEach(cell => {
							cols += cell.colSpan || 1;
					});
					maxColumns = Math.max(maxColumns, cols);
			});
				return maxColumns;
	}

	addRowBtn.addEventListener('click', () => {
			console.log('addRowBtn clicked');
			if (tableData.rows.length === 0) {
					console.log('Table has no rows, creating initial row');
					tableData.rows.push({ cells: [] });
					addColBtn.click();
					addColBtn.click();
					addColBtn.click();
					addColBtn.click();
					renderTable();
					return;
			}
		 numberOfColumns = calculateMaxColumns();
		console.log('Number of columns:', numberOfColumns);
		const newRow = { cells: [] };
				for (let i = 0; i < numberOfColumns; i++) {
					newRow.cells.push({ value: '', is_editable: true, colSpan: 1, rowSpan: 1 });
				}
			tableData.rows.push(newRow);
			renderTable();
			console.log('Table data after adding row:', tableData);
	});

	removeRowBtn.addEventListener('click', () => {
			if (selectedRowIndex === -1) {
					alert('Выделите ячейку для удаления строки');
					return;
			}
			tableData.rows.splice(selectedRowIndex, 1);
			selectedRowIndex = -1;
			selectedColIndex = -1;
			renderTable();
	});

	addColBtn.addEventListener('click', () => {
			if (tableData.rows.length === 0) {
					tableData.rows.push({ cells: [] });
					tableData.rows[0].cells.push({ value: '', is_editable: true, colSpan: 1, rowSpan: 1 });
					renderTable();
					return;
			}
			tableData.rows.forEach(row => {
					row.cells.push({ value: '', is_editable: true, colSpan: 1, rowSpan: 1 });
			});
			numberOfColumns = calculateMaxColumns();
			renderTable();
	});

	removeColBtn.addEventListener('click', () => {
			if (selectedColIndex === -1) {
					alert('Выделите ячейку для удаления столбца');
					return;
			}
			tableData.rows.forEach(row => {
					row.cells.splice(selectedColIndex, 1)
			});
			selectedRowIndex = -1;
			selectedColIndex = -1;
			numberOfColumns = calculateMaxColumns();
			renderTable();
	});

 mergeCellsBtn.addEventListener('click', () => {
	if (selectedCells.length < 2) {
		alert('Выделите несколько ячеек для объединения.');
		 return;
	}

	selectedCells.sort((a, b) => {
		 if (a.rowIndex !== b.rowIndex) {
					return a.rowIndex - b.rowIndex;
			 }
			 return a.cellIndex - b.cellIndex;
	 });

	const start = selectedCells[0];
	const end = selectedCells[selectedCells.length - 1];
	let canMerge = true;

	console.log("Selected cells:", selectedCells);
	console.log("Start cell:", start);
	console.log("End cell:", end);

if (selectedCells.length > 1) {
		for (let i = 0; i < selectedCells.length - 1; i++) {
				const currentCell = selectedCells[i];
					const nextCell = selectedCells[i + 1];
					const currentCellData = tableData.rows[currentCell.rowIndex].cells[currentCell.cellIndex];
					 const nextCellData = tableData.rows[nextCell.rowIndex].cells[nextCell.cellIndex];

				 const currentCellRightEdge = currentCell.cellIndex + (currentCellData.colSpan || 1);
					const currentCellBottomEdge = currentCell.rowIndex + (currentCellData.rowSpan || 1);

			if (currentCell.rowIndex === nextCell.rowIndex) {
					 if(currentCellRightEdge !== nextCell.cellIndex) {
							canMerge = false;
							 console.log('Not adjacent in a row');
							break;
					 }
			} else if (currentCell.cellIndex === nextCell.cellIndex) {
					if (currentCellBottomEdge !== nextCell.rowIndex) {
							canMerge = false;
							console.log('Not adjacent in a column');
							break;
					}
			} else {
						canMerge = false;
					 console.log('Not in the same row or column');
						break;
				}
		}
 }


	if (!canMerge) {
			alert('Ячейки должны быть соседними в одной строке или столбце для объединения.');
			return;
	}
	let newRowSpan = end.rowIndex - start.rowIndex + 1;
	let newColSpan = end.cellIndex - start.cellIndex + 1;
		const startCell = tableData.rows[start.rowIndex].cells[start.cellIndex];
		 startCell.colSpan = newColSpan;
			startCell.rowSpan = newRowSpan;

		let rowsToRemove = [];

	for (let i = 0; i < selectedCells.length; i++) {
				const { rowIndex, cellIndex } = selectedCells[i];
			 if (rowIndex === start.rowIndex && cellIndex === start.cellIndex) continue;
				rowsToRemove.push({rowIndex, cellIndex})
	}
 rowsToRemove.sort((a, b) => {
			if (a.rowIndex !== b.rowIndex) {
					 return b.rowIndex - a.rowIndex;
				}
			return b.cellIndex - a.cellIndex;
	 })

 rowsToRemove.forEach(cellToRemove => {
			 tableData.rows[cellToRemove.rowIndex].cells.splice(cellToRemove.cellIndex, 1);
	})

			selectedCells = [];
			selectedRowIndex = -1;
			selectedColIndex = -1;
			renderTable();
});


	splitCellBtn.addEventListener('click', () => {
			if (selectedRowIndex === -1 || selectedColIndex === -1) {
					alert('Выделите ячейку для разделения');
					return;
			}

			const cell = tableData.rows[selectedRowIndex].cells[selectedColIndex];
			if (!cell) return;

			if (cell.colSpan === 1 && cell.rowSpan === 1) {
					alert('Ячейка не объединена');
					return;
			}

			const colSpan = cell.colSpan;
			const rowSpan = cell.rowSpan;
			const rowIndex = selectedRowIndex;
			const cellIndex = selectedColIndex;

			const newRows = [...tableData.rows];
			newRows[rowIndex].cells.splice(cellIndex, 1);

			for (let i = 0; i < rowSpan; i++) {
					for (let j = 0; j < colSpan; j++) {
							if (i === 0 && j === 0) continue;
							const newRowIndex = rowIndex + i;
							const newCellIndex = cellIndex + j;
							const newCell = {
									value: '',
									is_editable: true,
									colSpan: 1,
									rowSpan: 1
							};
							if (newRowIndex < newRows.length) {
									newRows[newRowIndex].cells.splice(newCellIndex, 0, newCell);
							} else {
									const newRow = {
											cells: new Array(tableData.rows[0].cells.length).fill(null).map(() => ({
													value: "",
													is_editable: true,
													colSpan: 1,
													rowSpan: 1
											}))
									};
									newRows.push(newRow);
									if(newRowIndex < newRows.length) {
										 newRows[newRowIndex].cells.splice(newCellIndex, 0, newCell);
									 }
							}
					}
			}

			tableData = { rows: newRows };
			selectedCells = [];
			selectedRowIndex = -1;
			selectedColIndex = -1;
			renderTable();
	});

		saveTableBtn.addEventListener('click', () => {
			const tableName = tableNameInput.value.trim();
			const additionalInfo = additionalInfoInput.value.trim(); // Получаем дополнительную информацию из поля
			if (!tableName) {
					alert('Введите название таблицы');
					return;
			}
			if (!tableData || !tableData.rows || tableData.rows.length === 0) {
					alert('Добавьте хотя бы одну строку в таблицу.');
					return;
			}

			let table_jsonData;
			try {
					table_jsonData = JSON.stringify({ tableData });
					if (!table_jsonData) {
							throw new Error('table_jsonData is null');
					}
			} catch (error) {
					console.error('Ошибка при преобразовании в JSON', error);
					alert('Произошла ошибка при обработке данных. Проверьте консоль');
					return;
			}

			fetch('/update-or-save-table', {
					method: 'POST',
					headers: {
							'Content-Type': 'application/json',
					},
					body: JSON.stringify({ table_name: tableName, table_table_jsonData: table_jsonData, additional_info: additionalInfo }), // Передаем дополнительную информацию в запросе
			})
					.then(response => {
							console.log('Fetch response status:', response.status);
							return response.json()
					})
					.then(data => {
							console.log('Data from server:', data);
							if (data.success) {
									alert('Таблица сохранена успешно!');
									// Перенаправляем на table.html
									window.location.href = '/admin/constructor-table/table.html';
							} else {
									console.error('Ошибка сохранения на сервере:', data.error || 'Неизвестная ошибка');
									alert('Ошибка сохранения таблицы!');
							}
					})
					.catch(error => {
							console.error('Ошибка сохранения', error);
							alert('Произошла ошибка!');
					});
	});

 if (tableName && editMode) {
			fetch(`/get-table?table_name=${tableName}`)
					.then(response => {
							console.log('Fetch response status:', response.status);
							return response.json()
					})
					.then(data => {
							console.log('Data from server:', data);
							if (data.success) {
									tableData = JSON.parse(data.table.table_data).tableData;
									if (tableData.rows.length > 0) {
										numberOfColumns = calculateMaxColumns();
											console.log('Number of columns after load table:', numberOfColumns);
									}
									tableNameInput.value = tableName;
				 additionalInfoInput.value = data.table.additional_info || '';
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
	}
});