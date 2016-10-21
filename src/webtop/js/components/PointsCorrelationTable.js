/**
 * Created by Administrator on 2016-7-11.
 */
import React, {Component, PropTypes} from 'react';
import {Table,Spin} from 'antd';

class PointsCorrelationTable extends Component {

    render (){
        const {height,selectedKeys,pageSize,correlations,metricSet,chartType} = this.props;
        if(!correlations){
            return (
                <div className='v-init-loading'>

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
        const tableHtml=undefined;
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
        if(chartType == 'scatter'){
            return (
            <Table columns={columns} dataSource={dataSource} bodyStyle={bodyStyle} scroll={{x:200,y:200}}
                       pagination={pagination} size="middle"></Table>
            )
        } 
        else{
            return (
            <Table rowSelection={rowSelection} columns={columns} dataSource={dataSource} bodyStyle={bodyStyle} scroll={{x:200,y:200}}
                       pagination={pagination} size="middle"></Table>
            )
        }
        
    }
    handlePointsSelectChange(keys){
        if(this.props.onChange){
            this.props.onChange(keys);
            }
        }
    getDimensionScatter(values){
        this.setState({
            data: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }

    integrateData(){
        const {lang,correlations,metricSet,selectedKeys,model} = this.props;
        let dataSource = [],columns = [{title: lang.pointName,dataIndex: 'name',width:100}];
        if(model){
            let pointIds=[],dimensions=[];
            if(selectedKeys){
                selectedKeys.forEach(dimensionId => {
                    if(typeof(dimensionId) == 'string'){
                        let id = (dimensionId.split('_'))[1];
                        let name = (dimensionId.split('_'))[0];
                        if(name == 'dimension'){
                            pointIds.push(id);
                        }
                    }
                });
            }
            dimensions = model.get('dimensions');
            if(pointIds.length && dimensions){
                dimensions.forEach(dimension => {
                    const dimensionId = dimension.get('id');
                    pointIds.forEach(pointId => {
                        if(dimensionId==pointId){
                            let column = {
                            title: dimension.get('name'),
                            dataIndex: 'dimension_' + dimensionId,
                            sorter: (a, b) => a['dimension_' + dimensionId] - b['dimension_' + dimensionId],
                            width: 120
                            };
                        columns.push(column);
                        }
                    });
                });
                dimensions.forEach(dimension =>{
                    const dimensionId = dimension.get('id');
                    let obj = {
                        key: dimensionId,
                        name: dimension.get('name')
                    };
                correlations.forEach(correlation => {
                    let dataIndex = null;
                    if(correlation.dimensionId1 == dimensionId){
                        dataIndex = 'dimension_' + correlation.dimensionId2;
                    }else if(correlation.dimensionId2 == dimensionId){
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
            }
        }
        else{
            const {dimensions} = metricSet;
            dimensions.forEach(dimension => {
                let column = {
                    title: dimension.name,
                    dataIndex: 'dimension_' + dimension.id,
                    sorter: (a, b) => a['dimension_' + dimension.id] - b['dimension_' + dimension.id],
                    width: 120
                };
            columns.push(column);
            });
            dimensions.forEach(dimension => {
                let obj = {
                    key: dimension.id,
                    name: dimension.name
                };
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
        }
        return {
            dataSource: dataSource,
            columns: columns
        };
    }
}

module.exports = PointsCorrelationTable;