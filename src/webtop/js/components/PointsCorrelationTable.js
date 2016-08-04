/**
 * Created by Administrator on 2016-7-11.
 */
import React, {Component, PropTypes} from 'react';
import {Table,Spin} from 'antd';

class PointsCorrelationTable extends Component {

    render (){
        const {height,selectedKeys,pageSize,correlations,metricSet} = this.props;
        if(!correlations || !metricSet){
            return (
                <div className='v-init-loading'>
                    请稍后，数据正在加载中 <Spin />
                </div>
            )
        }
        let bodyStyle = {
            height: 300
        };
        if(height){
            bodyStyle.height = height;
        }
        const data = this.integrateData();
        const columns = data.columns;
        const tableWidth = columns.length * 120 - 20;
        const dataSource = data.dataSource;
        let pagination = false;
        if(pageSize){
            pagination = {
                pageSize: pageSize ,
                total:dataSource.length
            }
        }
        let rowSelection = null;
        if(selectedKeys){
            rowSelection = {
                selectedRowKeys: selectedKeys,
                onChange: this.handlePointsSelectChange.bind(this)
            };
        }
        return (
            <div style={{width: tableWidth}}>
                <Table rowSelection={rowSelection} columns={columns} dataSource={dataSource} bodyStyle={bodyStyle} scroll={{x:200,y:200}}
                       pagination={pagination} size="middle"></Table>
            </div>
        )
    }

    handlePointsSelectChange(keys){
        if(this.props.onChange){
            this.props.onChange(keys);
        }
    }

    integrateData(){
        const {lang,correlations,metricSet} = this.props;
        const {dimensions} = metricSet;
        let dataSource = [],columns = [{title: lang.pointName,dataIndex: 'name',width:100}];
        dimensions.forEach(dimension => {
            let column = {
                title: dimension.fullName,
                dataIndex: 'dimension_' + dimension.id,
                sorter: (a, b) => a['dimension_' + dimension.id] - b['dimension_' + dimension.id],
                width: 120
            };
            let obj = {
                key: dimension.id,
                name: dimension.fullName
            };
            columns.push(column);
            correlations.forEach(correlation => {
                let dataIndex = null;
                if(correlation.dimensionId1 == dimension.id){
                    dataIndex = 'dimension_' + correlation.dimensionId2;
                }else if(correlation.dimensionId2 == dimension.id){
                    dataIndex = 'dimension_' + correlation.dimensionId1;
                }
                let value = '';
                if(correlation.correlation){
                    if(correlation.correlation != 1){
                        value = (correlation.correlation).toFixed(4);
                    }else{
                        value = correlation.correlation;
                    }
                }
                if(dataIndex){
                    obj[dataIndex] = value;
                }
            });
            dataSource.push(obj);
        });
        return {
            dataSource: dataSource,
            columns: columns
        };
    }
}

module.exports = PointsCorrelationTable;