/**
 * Created by Administrator on 2016-7-11.
 */
import React, {Component, PropTypes} from 'react';
import {Table,Spin} from 'antd';

class PointsCorrelationTable extends Component {

    render (){
        const {height,pageSize,correlations,chartType} = this.props;
        if(!correlations){
            return null;
        }
        let bodyStyle = {
            height: 300
        };
        if(height){
            bodyStyle.height = height;
        }
        const data = this.integrateData();
        const columns = data.columns;
        const dataSource = data.dataSource;
        let pagination = false;
        if(pageSize){
            pagination = {
                pageSize: pageSize ,
                total:dataSource.length
            }
        }
        const rowSelection = {
            onChange: this.handlePointsSelectChange.bind(this)
        };

        return (
            <div>
                {chartType == 'scatter' ?
                    <Table columns={columns} dataSource={dataSource} bodyStyle={bodyStyle} scroll={{x:true,y:true}}
                                                 pagination={pagination} size="middle"/>:
                    <Table rowSelection={rowSelection} columns={columns} dataSource={dataSource} bodyStyle={bodyStyle} scroll={{x:true,y:true}}
                           pagination={pagination} size="middle"/>
                }
            </div>
        )
    }

    handlePointsSelectChange(keys){
        const {onChange} = this.props;
        if(onChange){
            onChange(keys);
        }
    }

    handleViewDimensionsScatter(dimensions){
        const {onChange} = this.props;
        if(onChange){
            onChange(dimensions);
        }
    }

    integrateData(){
        const {lang,correlations,metricSet,tableColumns,model,chartType} = this.props;
        let dataSource = [],columns = [{title: lang.pointName,dataIndex: 'name',width:100}],pointIds = [];
        const spanStyle = {
            display: 'inline-block',
            height: '31px',
            color: '#333333',
            cursor: 'pointer',
            lineHeight: '31px',
            width: '120px',
            textAlign: 'center',
            margin: '0 0',
            wordBreak: 'break-all'
        };
        if(tableColumns && tableColumns.length){
            tableColumns.forEach(item => {
                const pointId = (item.split('_'))[1];
                pointIds.push(pointId);
            });
        }
        if(model){
            const dimensions = model.get('dimensions') || [];
            if(pointIds.length && dimensions && correlations){
                dimensions.forEach(dimension => {
                    const dimensionId = dimension.get('id');
                    pointIds.forEach(pointId => {
                        const dataIndex = 'dimension_' + dimensionId;
                        if(pointId == dimensionId){
                            let column = {
                            title: dimension.get('name'),
                            dataIndex: dataIndex,
                            sorter: (a, b) => a[dataIndex] - b[dataIndex],
                            width: 120
                            };
                            if(chartType == 'scatter'){
                                column.render = (item,data,index) => {
                                    const dimensionIds = [parseInt(pointId,10),data.key];
                                    return <span style={spanStyle} onClick={this.handleViewDimensionsScatter.bind(this,dimensionIds)}>{data[dataIndex]}</span>;
                                };
                            }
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
                        let dataIndex = null,pointId = null;
                        if(correlation.dimensionId1 == dimensionId){
                            dataIndex = 'dimension_' + correlation.dimensionId2;
                            pointId = correlation.dimensionId2;
                        }else if(correlation.dimensionId2 == dimensionId){
                            dataIndex = 'dimension_' + correlation.dimensionId1;
                            pointId = correlation.dimensionId1;
                        }
                        let value = '';
                        if(correlation.correlation){
                            if(correlation.correlation != 1){
                                value = (correlation.correlation).toFixed(4);
                            }else{
                                value = correlation.correlation;
                            }
                        }
                        if(dataIndex && pointIds.indexOf(''+ pointId) != -1){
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