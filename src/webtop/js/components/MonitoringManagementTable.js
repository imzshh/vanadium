/**
 * Created by benyue.liu on 2016/5/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Table,Row,Col,Input} from 'antd';

class MonitoringManagementTable extends Component {

    constructor(props){
        super(props);
        this.state = {
            queryValue: ''
        };
    }

    render(){
        let {lang,features,regionId,regions} = this.props;
        let {queryValue} = this.state;
        let dataSource = [];
        if (features&&regions) {
            dataSource = [];
            regions.forEach(region => {
                if (regionId && region.get('id') != regionId) {
                    return;
                }
                let dimensionIdsOfRegion = region.get('dimensionIds');
                features.forEach(feature => {
                    let dimensions = feature.get('dimensions');
                    dimensions.forEach(dimension => {
                        if (dimensionIdsOfRegion.indexOf(dimension.get('id')) === -1) {
                            return;
                        }
                        let obj = this.handleInteData(feature,dimension);
                        dataSource.push(obj);
                    });
                });
            });
        }

        if(!regionId&&features){
            dataSource = [];
            features.forEach(feature => {
                let dimensions = feature.get('dimensions');
                dimensions.forEach(dimension => {
                    let obj = this.handleInteData(feature,dimension);
                    dataSource.push(obj);
                });
            });
        }
        if(queryValue){
            dataSource = this.getQueryFeatures(dataSource,queryValue);
        }
        let len = dataSource.length;

        let columns = [{
            title:lang.monitoringName,
            dataIndex:'name',
            width:120
        },{
            title:lang.description,
            dataIndex:'description',
            width:180
        },{
            title:lang.theoreticalValue,
            dataIndex:'Nominal',
            width:100
        },{
            title:lang.trendUpperLimit,
            dataIndex:'TrendUpper',
            width:80
        },{
            title:lang.trendLowerLimit,
            dataIndex:'TrendLower',
            width:80
        },{
            title:lang.specUpperLimit,
            dataIndex:'SpecUpper',
            width:80
        },{
            title:lang.specLowerLimit,
            dataIndex:'SpecLower',
            width:80
        },{
            title:lang.rejectUpperLimit,
            dataIndex:'RejectUpper',
            width:90
        },{
            title:lang.rejectLowerLimit,
            dataIndex:'RejectLower',
            width:90
        },{
            title:lang.cpUpperLimit,
            dataIndex:'CpUpper',
            width:80
        },{
            title:lang.cpLowerLimit,
            dataIndex:'CpLower',
            width:80
        },{
            title:lang.cpkUpperLimit,
            dataIndex:'CpkUpper',
            width:80
        },{
            title:lang.cpkLowerLimit,
            dataIndex:'CpkLower',
            width:80
        },{
            title:lang.sixUpperLimit,
            dataIndex:'SixSigmaUpper',
            width:80
        },{
            title:lang.sixLowerLimit,
            dataIndex:'SixSigmaLower',
            width:80
        },{
            title:lang.monitoringLevel,
            dataIndex:'monitoringLevel'
        }];

        return(
            <div>
                <Row type="flex" justify="start" style={{marginTop:"1em"}}>
                    <label style={{right: "5px"}}>{lang.query}</label>
                    <Input type="text" value={queryValue} onChange={this.handleQueryInputValueChange.bind(this)}/>
                </Row>
                <Table style={{marginTop:"1em"}} dataSource={dataSource} onRowClick={this.handlerRowClick.bind(this)} scroll={{y:240}} columns={columns} size='middle' pagination={{pageSize:50,total:len}} bordered />
            </div>
        )
    }

    handleQueryInputValueChange(e){
        this.setState({
            queryValue: e.target.value
        });
    }

    getQueryFeatures(data,queryValue){
        let features = [];
        if(data){
            data.forEach(item => {
                let name = item.name;
                if(name.indexOf(queryValue) != -1){
                    features.push(item);
                }
            });
        }
        return features;
    }

    handleInteData(feature,dimension){
        let featureName = feature.get('name');
        if(dimension.get('code')){
            featureName = feature.get('name') + '[' + dimension.get('code') + ']';
        }
        let formula = dimension.get('formula');
        if(formula){
            let equation = formula.get("equation");
            let parameters = formula.get("parameters");
            let parametersArray = [];
            parameters.forEach(parameter => {
                let obj = {};
                obj.name = parameter.get("name");
                obj.pointId = parameter.get("pointId");
                parametersArray.push(obj);
            });
            formula = {
                equation: equation,
                parameters: parametersArray
            };
        }
        let obj = {
            monitoringLevel: '',
            description: dimension.get('description'),
            name: featureName,
            key: dimension.get('id'),
            formula:formula,
            parentCode:feature.get('code'),
            childrenCode:dimension.get('code')
        };
        let tolerances = dimension.get('tolerances');
        tolerances.forEach(tolerance => {
            if(tolerance.get('value')){
                obj[tolerance.get('name')] = tolerance.get('value');
            }else{
                obj[tolerance.get('name')] = '';
            }
        });
        return obj;
    }

    handlerRowClick(data,index) {
        this.props.onClickRow(data);
    }
}
module.exports = MonitoringManagementTable;
