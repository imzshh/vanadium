/**
 * Created by idas on 2016/8/10.
 */
import React, {Component, PropTypes} from 'react';
import { Checkbox } from 'antd';

class VTable extends Component {

    constructor(props){
        super(props);
        this.state = {
            allChecked: false
        };
    }
    
    render(){
        const {columns,dataSource} = this.props;
        if(!columns || !dataSource){
            return null;
        }
        if(columns.constructor !== Array || dataSource.constructor !== Array){
            return null;
        }
        const colsHtml = this.trimColsHtml();
        const rowsHtml = this.trimRowsHtml();

        return (
            <div className='v-vTable-div'>
                <table>
                    <thead>
                        {colsHtml}
                    </thead>
                    <tbody style={{height: 200}}>
                        {rowsHtml}
                    </tbody>
                </table>
            </div>
        )
    }

    trimColsHtml(){
        const {columns,rowSelection} = this.props;
        let options = [];
        const {allChecked} = this.state;
        if(rowSelection){
            let checkboxHtml = <th key='allCheckbox'>
                <Checkbox checked={allChecked} onChange={this.handleAllCheckboxChange.bind(this)}></Checkbox>
            </th>;
            options[0] = checkboxHtml;
        }
        columns.forEach(col => {
            let thStyle = null;
            if(col.width){
                thStyle = {
                    width: col.width
                };
            }
            const thHtml = <th key={col.key} style={thStyle}>{col.title}</th>;
            options.push(thHtml);
        });
        return <tr>{options}</tr>;
    }

    trimRowsHtml(){
        const {columns,rowSelection,dataSource} = this.props;
        let trOptions = [];
        dataSource.forEach((row,rowIndex) => {
            let tdOptions = [];
            const boxChecked = this.trimSelectedTdCheckbox(row);
            if(rowSelection){
                tdOptions[0] = <td key={rowIndex}>
                    <Checkbox checked={boxChecked} onChange={this.handleTdCheckboxChange.bind(this,row,rowIndex)}></Checkbox>
                </td>;
            }
            columns.forEach((col,colIndex) => {
                let tdStyle = null,content = '';
                if(col.width){
                    tdStyle = {
                        width: col.width
                    };
                }
                if(row['' + col.dataIndex]){
                    content = row['' + col.dataIndex];
                }
                const thHtml = <td key={`key_${rowIndex}_${colIndex}`} style={tdStyle}
                                   onDoubleClick={this.handleTdDbClick.bind(this,col,row,rowIndex)}>{content}</td>;
                tdOptions.push(thHtml);
            });
            const bodyTr = <tr key={row.key} onClick={this.handleTBodyTrClick.bind(this,row,rowIndex)}>{tdOptions}</tr>;
            trOptions.push(bodyTr);
        });
        return trOptions;
    }

    trimSelectedTdCheckbox(row){
        const {selectedKeys} = this.props;
        let checked = false;
        selectedKeys.forEach(key => {
            if(key == row.key){
                checked = true;
            }
        });
        return checked;
    }

    handleTdDbClick(col,data,index){
        if(col.onDbClick){
            col.onDbClick(data,index);
        }
    }

    handleTBodyTrClick(data,index){
        const {onRowClick} = this.props;
        if(onRowClick){
            onRowClick(data,index);
        }
    }

    handleTdCheckboxChange(rowData,index){
        const {rowSelection,selectedKeys,dataSource} = this.props;
        let newKeys = [].concat(selectedKeys);
        if(newKeys.indexOf(rowData.key) == -1){
            newKeys.push(rowData.key);
        }else{
            newKeys.splice(newKeys.indexOf(rowData.key),1);
        }
        let isAllSelected = false;
        if(dataSource.length == newKeys.length){
            isAllSelected = true;
        }
        this.setState({
            allChecked: isAllSelected
        });
        if(rowSelection && rowSelection.onChange){
            rowSelection.onChange(newKeys);
        }
    }

    handleAllCheckboxChange(e){
        const {rowSelection,dataSource} = this.props;
        let keys = [];
        if(e.target.checked){
            if(dataSource){
                dataSource.forEach((row,rowIndex) => {
                    keys.push(row.key);
                });
            }
        }
        this.setState({
            allChecked: e.target.checked
        });
        if(rowSelection && rowSelection.onChange){
            rowSelection.onChange(keys);
        }
    }
}

module.exports = VTable;