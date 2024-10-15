import * as ExcelJs from 'exceljs';
import { workbook } from 'exceljs';
import { saveAs } from 'file-saver';

const DEFAULT_COLUMN_WIDTH = 20;

export function onExportBasicExcel(columns, list) {
    const workbook = new ExcelJs.Workbook();
    const worksheet = workbook.addWorksheet('产品质量报表');
    worksheet.properties.defaultRowHeight = 20;
    worksheet.columns = generateHeaders(columns);
    worksheet.addRows(list);
    saveWorkbook(workbook, 'product-quality-report.xlsx');
}

export function generateHeaders(columns) {
    const arr = [];
    columns.forEach((col) => {
        const obj = {
            header: col.title,
            key: col.dataIndex,
            width: col.width / 5 || DEFAULT_COLUMN_WIDTH,
        };

        if (typeof obj.header !== 'string') {
            obj.header = obj.header.props.children[0].props.children + ' ' + obj.header.props.children[2].props.children;
        }

        arr.push(obj);
    });
    console.log('arr', arr);
    return arr;
}

export function saveWorkbook(workbook, fileName) {
    workbook.xlsx.writeBuffer().then((data) => {
        const blob = new Blob([data], { type: '' });
        saveAs(blob, fileName);
    });
}
