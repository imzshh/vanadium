/**
 * Created by idas on 2016/8/10.
 */
import React, { Component } from 'react';
import { Checkbox, Icon } from 'antd';

class VTable extends Component {
    constructor(props) {
        super(props);
        this.state = {
            allChecked: false,
            selectedKeys: [],
            dataSource: [],
            colName: null,
            order: null,
        };
    }

    render() {
        const { columns, height } = this.props;
        const { dataSource } = this.state;
        let tBodyHeight = 200;
        if (height) {
            tBodyHeight = height;
        }
        if (!columns || !dataSource) {
            return null;
        }
        if (columns.constructor !== Array || dataSource.constructor !== Array) {
            return null;
        }
        return (
            <div className="v-vTable-div">
                <table>
                    <thead>{this.trimColsHtml()}</thead>
                    <tbody style={{ height: tBodyHeight }}>{this.trimRowsHtml()}</tbody>
                </table>
            </div>
        );
    }

    componentWillMount() {
        const { selectedKeys, dataSource } = this.props;
        if (selectedKeys && selectedKeys.length) {
            this.setState({
                selectedKeys: selectedKeys || [],
            });
        }
        if (dataSource && dataSource.length) {
            this.setState({
                dataSource: dataSource || [],
            });
        }
    }

    shouldComponentUpdate(nextProps, nextState) {
        return (
            nextProps.columns != this.props.columns ||
            nextProps.dataSource != this.props.dataSource ||
            nextState.colName != this.state.colName ||
            nextState.selectedKeys != this.state.selectedKeys ||
            nextState.order != this.state.order
        );
    }

    componentWillReceiveProps(nextProps) {
        const { dataSource } = nextProps;
        if (dataSource != this.props.dataSource) {
            if (dataSource && dataSource.length) {
                this.setState({
                    dataSource: dataSource || [],
                });
            }
        }
    }

    jsonArraySort(order, sortBy) {
        var ordAlpah = order == 'asc' ? '>' : '<';
        var sortFun = new Function('a', 'b', 'return a.' + sortBy + ordAlpah + 'b.' + sortBy + '?1:-1');
        return sortFun;
    }

    handleNowColAscClick(col) {
        this.setState({
            colName: col.dataIndex,
            order: 'asc',
        });
    }

    handleNowColDescClick(col) {
        this.setState({
            colName: col.dataIndex,
            order: 'desc',
        });
    }

    trimColsHtml() {
        const { columns, rowSelection } = this.props;
        let options = [];
        const { allChecked } = this.state;
        if (rowSelection) {
            let checkboxHtml = (
                <th key="allCheckbox">
                    <Checkbox checked={allChecked} onChange={this.handleAllCheckboxChange.bind(this)}></Checkbox>
                </th>
            );
            options[0] = checkboxHtml;
        }
        columns.forEach((col, index) => {
            let thStyle = null,
                sortHtml = '';
            if (col.sorter) {
                sortHtml = (
                    <div className="v-table-sort">
                        <span onClick={this.handleNowColAscClick.bind(this, col)}>
                            <Icon type="caret-up" className="v-table-sort-icon"></Icon>
                        </span>
                        <span onClick={this.handleNowColDescClick.bind(this, col)}>
                            <Icon type="caret-down" className="v-table-sort-icon"></Icon>
                        </span>
                    </div>
                );
            }
            if (col.width) {
                thStyle = {
                    width: col.width,
                };
            }
            const thHtml = (
                <th key={index} style={thStyle}>
                    {col.title} {sortHtml}
                </th>
            );
            options.push(thHtml);
        });
        return <tr>{options}</tr>;
    }

    trimRowsHtml() {
        const { columns, rowSelection } = this.props;
        const { colName, order, dataSource } = this.state;
        let trOptions = [],
            newDataSource = [].concat(dataSource);
        if (colName && order) {
            newDataSource = newDataSource.sort(this.jsonArraySort(order, colName));
        }
        newDataSource.forEach((row, rowIndex) => {
            let tdOptions = [];
            if (rowSelection) {
                tdOptions[0] = (
                    <td key={rowIndex}>
                        <Checkbox checked={row.checked} onChange={this.handleTdCheckboxChange.bind(this, row, rowIndex)}></Checkbox>
                    </td>
                );
            }
            columns.forEach((col, colIndex) => {
                let tdStyle = null,
                    content = '';
                if (col.width) {
                    tdStyle = {
                        width: col.width,
                    };
                }
                if (row['' + col.dataIndex]) {
                    content = row['' + col.dataIndex];
                }
                const thHtml = (
                    <td key={`key_${rowIndex}_${colIndex}`} style={tdStyle} onDoubleClick={this.handleTdDbClick.bind(this, col, row, rowIndex)}>
                        <a>{content}</a>
                    </td>
                );
                tdOptions.push(thHtml);
            });
            const bodyTr = (
                <tr key={row.key} onClick={this.handleTBodyTrClick.bind(this, row, rowIndex)}>
                    {tdOptions}
                </tr>
            );
            trOptions.push(bodyTr);
        });
        return trOptions;
    }

    handleTdDbClick(col, data, index) {
        if (col.onDbClick) {
            col.onDbClick(data, index);
        }
    }

    handleTBodyTrClick(data, index) {
        const { onRowClick } = this.props;
        if (onRowClick) {
            onRowClick(data, index);
        }
    }

    handleTdCheckboxChange(rowData, index) {
        const { rowSelection } = this.props;
        const { dataSource } = this.state;
        const { selectedKeys } = this.state;
        let newKeys = [].concat(selectedKeys);
        const keyIndex = newKeys.indexOf(rowData.key);
        if (keyIndex == -1) {
            newKeys.push(rowData.key);
        } else {
            newKeys.splice(keyIndex, 1);
        }
        let newDataSource = [];
        if (dataSource && dataSource.length) {
            newDataSource = [].concat(dataSource);
            const rowIndex = dataSource.findIndex((row) => row.key == rowData.key);
            if (rowIndex != -1) {
                newDataSource[rowIndex].checked = !newDataSource[rowIndex].checked;
            }
        }
        let isAllSelected = false;
        if (dataSource.length == newKeys.length) {
            isAllSelected = true;
        }
        this.setState(
            {
                selectedKeys: newKeys,
                allChecked: isAllSelected,
                dataSource: newDataSource,
            },
            () => {
                if (rowSelection && rowSelection.onChange) {
                    rowSelection.onChange(newKeys);
                }
            },
        );
    }

    handleAllCheckboxChange(e) {
        const { rowSelection } = this.props;
        const { dataSource } = this.state;
        let keys = [];
        if (dataSource) {
            dataSource.forEach((row, rowIndex) => {
                row.checked = e.target.checked;
                if (e.target.checked) {
                    keys.push(row.key);
                }
            });
        }
        this.setState(
            {
                selectedKeys: keys,
                allChecked: e.target.checked,
            },
            () => {
                if (rowSelection && rowSelection.onChange) {
                    rowSelection.onChange(keys);
                }
            },
        );
    }
}

module.exports = VTable;
