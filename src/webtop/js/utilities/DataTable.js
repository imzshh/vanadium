import Immutable, { Iterable, OrderedMap } from 'immutable';
import * as typeUtility from './typeUtility';

export default class DataTable {
    constructor(rowsOrDataTable, option) {
        if (!option) {
            option = {
                idColumnName: 'id',
            };
        }

        if (!option.idColumnName) {
            option.idColumnName = 'id';
        }

        this._idColumnName = option.idColumnName;

        if (rowsOrDataTable instanceof DataTable) {
            this._rowsMapById = rowsOrDataTable._rowsMapById;
            return;
        }

        let rows = rowsOrDataTable;
        this._rowsMapById = new OrderedMap();
        if (!rows) {
            return;
        }

        this.__upsertMutate(rows);
    }

    static upsert(dataTable, rows) {
        if (!dataTable) {
            dataTable = new DataTable();
        }
        return dataTable.upsert(rows);
    }

    static deleteById(dataTable, id) {
        if (!dataTable) {
            dataTable = new DataTable();
        }
        return dataTable.deleteById(id);
    }

    static getById(dataTable, id) {
        if (!dataTable) {
            return null;
        }

        return dataTable.getById(id);
    }

    __strictDataRow(row) {
        if (!Iterable.isIterable(row)) {
            row = Immutable.fromJS(row);
        }

        if (!Iterable.isKeyed(row)) {
            throw new Error('Rows add into DataTable must be keyed.');
        }

        if (!row.get(this._idColumnName)) {
            throw new Error("'" + this._idColumnName + "' property is required for rows to be added into DataTable.");
        }

        return row;
    }

    __upsertMutate(rows) {
        if (!Array.isArray(rows)) {
            rows = [rows];
        }

        this._rowsMapById = this._rowsMapById.withMutations((rowsMapById) => {
            rows.forEach((row) => {
                row = this.__strictDataRow(row);

                let id = row.get(this._idColumnName).toString();
                if (rowsMapById.has(id)) {
                    rowsMapById.update(id, (oldValue) => oldValue.merge(row));
                } else {
                    rowsMapById.set(id, row);
                }
            });
        });
    }

    upsert(rows) {
        if (!rows) {
            console.error('Warning: Can not upsert null into a DataTable.');
            return this;
        }

        if (Array.isArray(rows) && !rows.length) {
            return this;
        }

        let newDataTable = new DataTable(this);
        newDataTable.__upsertMutate(rows);
        return newDataTable;
    }

    getById(id) {
        return this._rowsMapById.get(id.toString());
    }

    deleteById(id) {
        let newDataTable = new DataTable(this);
        newDataTable._rowsMapById = newDataTable._rowsMapById.delete(id.toString());
        return newDataTable;
    }

    clear() {
        return new DataTable();
    }

    count(predicate, context) {
        return this._rowsMapById.count(predicate, context);
    }

    toSeq() {
        return this._rowsMapById.toIndexedSeq();
    }

    forEach(iterator, context) {
        return this._rowsMapById.toList().forEach(iterator, context);
    }

    map(mapper, context) {
        return this._rowsMapById.toList().map(mapper, context);
    }

    filter(predicate, context) {
        return this._rowsMapById.toList().filter(predicate, context);
    }

    find(predicate, context, notSetValue) {
        return this._rowsMapById.toList().find(predicate, context, notSetValue);
    }
}
