/**
 * Created by idas on 2016/8/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {message,Table} from 'antd';

class CrossCorrelationPartsTable extends Component {

    render(){
        const {columns,dataSource} = this.trimData();

        let tableStyle = {
            height: 'calc((100vh - 390px)/2)',
            minHeight: 150
        };
        let tableParams = {
            dataSource: [],
            columns: columns
        };
        if(dataSource && dataSource.length){
            tableParams = {
                dataSource: dataSource,
                columns: columns,
                bodyStyle: tableStyle,
                scroll: {x:200,y:200}
            };
        }
        return(
            <Table {...tableParams} size='middle' pagination={false}/>
        )
    }

    trimData(){
        const {lang,data} = this.props;
        let columns = [],dataSource = [];
        if(data){
            const {dimensions,cycles,metrics} = data;
            if(!cycles.length || !metrics.length){
                return;
            }
            dimensions.forEach((dimension,dimensionIndex) => {
                if(dimensionIndex == 0){
                    columns[0] = {
                        title: lang.monitoring,
                        dataIndex: 'name',
                        width: 120
                    };
                }
                let dataSourceObj = {
                    key: dimension.id,
                    name: dimension.name
                };
                cycles.forEach(cycle => {
                    if(dimensionIndex == 0){
                        let columnsObj = {
                            title: cycle.code,
                            dataIndex: 'cycle_' + cycle.id,
                            width: 80
                        };
                        columns.push(columnsObj);
                    }
                    
                    metrics.forEach(metric => {
                        if (metric.cycleId == cycle.id) {
                            if (dimension.id == metric.dimensionId) {
                                dataSourceObj['cycle_' + cycle.id] = metric.deviation
                            }
                        }
                    });
                });
                dataSource.push(dataSourceObj);
            });
        }
        return {columns,dataSource};
    }
}

export default reduxUtility.connectComponent({
    component: CrossCorrelationPartsTable,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});