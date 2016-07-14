/**
 * Created by Administrator on 2016-7-11.
 */
import React, {Component, PropTypes} from 'react';
import {Table} from 'antd';

class PointsCorrelationTable extends Component {

    render (){
        const {correlations,metricSet,height,selectedKeys,pageSize} = this.props;
        let bodyStyle = {
            height: 300
        };
        let divStyle = {
            textAlign: 'center',
            width: '100%',
            marginTop: 150,
            height: 300
        };
        if(height){
            bodyStyle.height = height;
        }
        if(!correlations || !metricSet){
            return <div style={divStyle}>暂无数据</div>;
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
        let rowSelection = null;
        if(selectedKeys){
            rowSelection = {
                selectedRowKeys: selectedKeys,
                onChange: this.handlePointsSelectChange.bind(this)
            };
        }
        return (
            <Table rowSelection={rowSelection} columns={columns} dataSource={dataSource} bodyStyle={bodyStyle} scroll={{x:200,y:200}}
                   pagination={pagination}></Table>
        )
    }

    handlePointsSelectChange(keys){
        if(this.props.onChange){
            this.props.onChange(keys);
        }
        console.log('keys',keys);
    }

    integrateData(){
        const {correlations,metricSet,lang} = this.props;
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