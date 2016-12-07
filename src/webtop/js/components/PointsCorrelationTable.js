/**
 * Created by Administrator on 2016-7-11.
 */
import React, {Component, PropTypes} from 'react';
import {Table,Spin} from 'antd';

class PointsCorrelationTable extends Component {

    render (){
        const {height,pageSize,correlations,chartType,noCheck} = this.props;
        if(!correlations){
            return null;
        }
        let bodyStyle = {
            height: 290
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
        const xValue = 120*(columns.length);

        let tableParams = {
            columns: columns,
            dataSource: [],
            scroll: {x:xValue}
        };
        if(dataSource && dataSource.length){
            tableParams = {
                columns: columns,
                dataSource: dataSource,
                scroll: {x:xValue,y: bodyStyle.height},
                bodyStyle: bodyStyle,
                pagination: pagination
            };
        }

        return (
            <div className="v-table-td">
                {chartType == 'scatter' || noCheck?
                    <div className="v-correlation-table-tr">
                        <Table {...tableParams} size="middle"/>
                    </div> : <Table rowSelection={rowSelection} {...tableParams} size="middle"/>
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
        const headStyle = {
            display: 'inline-block',
            height:'35px',
            lineHeight: '35px',
            width: 'auto'
        };
        const spanStyle = {
            display: 'block',
            height: '35px',
            lineHeight: '35px',
            paddingLeft: '5px',
            width: 140,
            margin: 0,
            wordBreak: 'break-all'
        };
        let dataSource = [],pointIds = [],
            columns = [{
                title: <div style={headStyle}>{lang.pointName}</div>,
                dataIndex: 'name',
                render: (item,data,index) => {
                    return <span style={Object.assign({},spanStyle,{width: 100})}>{data.name}</span>;
                },
                width:100
            }];
        if(tableColumns && tableColumns.length){
            let dimensionIdObj = {};
            tableColumns.forEach(item => {
                const pointId = (item.split('_'))[1];
                if(!dimensionIdObj['pointId'+ pointId]){
                    dimensionIdObj['pointId'+ pointId] = 1;
                    pointIds.push(pointId);
                }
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
                                title: <div style={headStyle}>{dimension.get('name')}</div>,
                                dataIndex: dataIndex,
                                sorter: (a, b) => a[dataIndex] - b[dataIndex],
                                render: (item,data,index) => {
                                    return <span style={spanStyle}>{data[dataIndex]}</span>;
                                },
                                width: 140
                            };
                            if(chartType == 'scatter'){
                                column.render = (item,data,index) => {
                                    const dimensionIds = [parseInt(pointId,10),data.key];
                                    return <span style={spanStyle} className="v-table-click-span" onClick={this.handleViewDimensionsScatter.bind(this,dimensionIds)}>{data[dataIndex]}</span>;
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
                    title: <div style={headStyle}>{dimension.name}</div>,
                    dataIndex: 'dimension_' + dimension.id,
                    sorter: (a, b) => a['dimension_' + dimension.id] - b['dimension_' + dimension.id],
                    render: (item,data,index) => {
                        return <span style={spanStyle}>{data['dimension_' + dimension.id]}</span>;
                    },
                    width: 140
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