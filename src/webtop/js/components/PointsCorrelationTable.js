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
        const xValue = 140*(columns.length);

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
            width: 140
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
                title: lang.pointName,
                dataIndex: 'name',
                render: (item,data,index) => {
                    return <span style={spanStyle}>{data.name}</span>;
                },
                width:140
            }];
        if(tableColumns && tableColumns.length){
            let dimensionIdObj = {};
            tableColumns.forEach(item => {
                const point = item.split('_');
                const pointId = point[1];
                if(point[0] == 'dimension' && !dimensionIdObj['pointId'+ pointId]){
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
                    const dataIndex = 'dimension_' + dimensionId;
                    if(pointIds.indexOf(dimension.get('id') + '') > -1){
                        let column = {
                            title: dimension.get('name'),
                            dataIndex: dataIndex,
                            sorter: (a, b) => a[dataIndex] - b[dataIndex],
                            render: (item,data,index) => {
                                return <span style={spanStyle}>{data[dataIndex]}</span>;
                            },
                            width: 140
                        };
                        if(chartType == 'scatter'){
                            column.render = (item,data,index) => {
                                const dimensionIds = [parseInt(dimensionId,10),data.key];
                                return <span style={spanStyle} className="v-table-click-span"
                                             onClick={this.handleViewDimensionsScatter.bind(this,dimensionIds)}>{data[dataIndex]}</span>;
                            };
                        }
                        columns.push(column);
                    }
                    let obj = {
                        key: dimensionId,
                        name: dimension.get('name')
                    };
                    const listItem = this.getCorrelationData(dimensionId,obj,pointIds);
                    dataSource.push(listItem);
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
                    render: (item,data,index) => {
                        return <span style={spanStyle}>{data['dimension_' + dimension.id]}</span>;
                    },
                    width: 140
                };
                columns.push(column);
                let obj = {
                    key: dimension.id,
                    name: dimension.name
                };
                const listItem = this.getCorrelationData(dimension.id,obj);
                dataSource.push(listItem);
            });
        }
        return {
            dataSource: dataSource,
            columns: columns
        };
    }

    getCorrelationData(dimensionId,obj,pointIds){
        const {correlations} = this.props;
        const currentObj = obj || {};
        correlations && correlations.forEach(correlation => {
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
            if(pointIds){
                if(dataIndex && pointIds.indexOf(''+ pointId) != -1){
                    currentObj[dataIndex] = value;
                }
            }else{
                dataIndex && (currentObj[dataIndex] = value);
            }
        });
        return currentObj;
    }
}

module.exports = PointsCorrelationTable;