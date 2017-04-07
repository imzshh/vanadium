/**
 * Created by benyue.liu on 2017/4/7.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import DateTime from '../utilities/DateTime';
import {Table} from 'antd';

class EChartsFooterBox extends Component {

    render(){
        const {lang,data} = this.props;
        const {columns,dataSource,style} = data || {};
        let bodyStyle = {
            width: "100%"
        };
        if(style){
            bodyStyle = Object.assign({},bodyStyle,style);
        }
        let tdWidth = '100%';
        if(!(columns && columns.length)){
            tdWidth = 100/5 + '%';
        }
        const cols = [{
            dataIndex: 'col_1',
            width: tdWidth
        },{
            dataIndex: 'col_2',
            width: tdWidth
        },{
            dataIndex: 'col_3',
            width: tdWidth
        },{
            dataIndex: 'col_4',
            width: tdWidth
        },{
            dataIndex: 'col_5',
            width: tdWidth
        }];
        const tableData = [{
            key: 1,
            col_1: 'cycle1',
            col_2: 'cycle2',
            col_3: 'cycle3',
            col_4: 'cycle4',
            col_5: 'cycle5'
        },{
            key: 2,
            col_1: 'remark1',
            col_2: 'remark2',
            col_3: 'remark3',
            col_4: 'remark4',
            col_5: 'remark5'
        }];
        const tableParams = {
            columns: cols || [],
            dataSource: tableData || [],
            bodyStyle: bodyStyle,
            pagination: false,
            size: 'small',
            showHeader: false,
            bordered: true
        };
        return (
            <div className="v-report-table">
                <ul className="v-report-table-title">
                    <li>No.</li>
                    <li>Remark</li>
                </ul>
                <div className="v-report-table-content">
                    <Table {...tableParams}/>
                </div>
            </div>
        )
    }
}

export default reduxUtility.connectComponent({
    component: EChartsFooterBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});