/**
 * Created by idas on 2016/8/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {message,Table} from 'antd';

class SelectDimensionsTable extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectedRowKeys: [],
            firstDimensions: null,
            secondDimensions: null
        };
    }

    render(){
        const {lang} = this.props;
        const {selectedRowKeys} = this.state;
        const pointColumns = [{
            title: lang.pointOfPartOne,
            dataIndex: 'firstDimensionCode'
        },{
            title: lang.pointOfPartTwo,
            dataIndex: 'secondDimensionCode'
        }];
        const pointDataSource = this.trimDimensionsList();
        const pointRowSelection = {
            selectedRowKeys: selectedRowKeys,
            onChange: this.getPointIdsList.bind(this)
        };
        return(
            <Table rowSelection={pointRowSelection} columns={pointColumns} size='middle' scroll={{x:true,y:200}}
                   style={{margin:'-10px'}} pagination={false} dataSource={pointDataSource}></Table>
        )
    }

    componentWillReceiveProps(nextProps){
        const {groups,firstPartId} = nextProps;
        if(groups){
            if(firstPartId == this.props.firstPartId){
                return;
            }
            if(firstPartId && !isNaN(parseInt(firstPartId))){
                const {models} = nextProps;
                const model = models.getById(firstPartId);
                if(model){
                    const features = model.get('features');
                    if(!features){
                        this.props.getModelDetailRequest({modelId:firstPartId});
                    }
                }
            }
        }else{
            this.props.listGroupsRequest();
        }
    }

    getPointIdsList(keys){
        const {onChange} = this.props;
        this.setState({
            selectedRowKeys: keys
        });
        if(onChange){
            const dimensionMappings = this.trimDimensionIdsList(keys);
            onChange(dimensionMappings);
        }
    }

    getPoints(partId){
        let points = [];
        if(partId && !isNaN(parseInt(partId))){
            const {models} = this.props;
            let features = [];
            const model = models.getById(partId);
            if(model){
                features = model.get('features') || [];
            }
            features.forEach(feature => {
                let dimensions = feature.get('dimensions');
                dimensions.forEach(dimension => {
                    let featureName = feature.get('name');
                    if(dimension.get('code')){
                        featureName = feature.get('name') + '[' + dimension.get('code') + ']';
                    }
                    let obj = {
                        name: featureName,
                        id: dimension.get('id')
                    };
                    points.push(obj);
                });
            });
        }
        return points;
    }

    getDimensionsList(){
        const {firstPartId,secondPartId} = this.props;
        const firstDimensions = this.getPoints(firstPartId);
        const secondDimensions = this.getPoints(secondPartId);
        return {firstDimensions:firstDimensions,secondDimensions:secondDimensions};
    }

    trimDimensionsList(){
        const {firstDimensions,secondDimensions} = this.getDimensionsList();
        let equalDimensions = [],firstNoEqual = [],secondNoEqual = [],newSecondDimensions = [];
        if(secondDimensions && secondDimensions.length){
            newSecondDimensions = [].concat(secondDimensions);
        }
        if(firstDimensions && firstDimensions.length){
            firstDimensions.forEach(firstItem => {
                let firstIsAdd = true;
                let objTwo = {
                    key: `firstDimension_${firstItem.id}`,
                    firstDimensionCode: firstItem.name
                };
                newSecondDimensions.forEach((secondItem,index) => {
                    if(firstItem.id == secondItem.id){
                        firstIsAdd = false;
                        newSecondDimensions.splice(index,1);
                        let objOne = {
                            key: `firstDimension_${firstItem.id}_secondDimension_${secondItem.id}`,
                            firstDimensionCode: firstItem.name,
                            secondDimensionCode: secondItem.name
                        };
                        equalDimensions.push(objOne);
                    }
                });
                if(firstIsAdd){
                    firstNoEqual.push(objTwo);
                }
            });
        }
        newSecondDimensions.forEach(item => {
            let secondObj = {
                key: `secondDimension_${item.id}`,
                secondDimensionCode: item.name
            };
            secondNoEqual.push(secondObj);
        });
        let dimensionsList1 = equalDimensions.concat(firstNoEqual);
        let dimensionsList2 = dimensionsList1.concat(secondNoEqual);
        return dimensionsList2;
    }

    trimDimensionIdsList(keys){
        let dimensionMappings = [];
        if(keys && keys.length){
            keys.forEach(dimension => {
                let keys = dimension.split('_');
                if(keys.length == 4){
                    let dimensionIdObj = {
                        dimensionId1: keys[1],
                        dimensionId2: keys[3]
                    };
                    dimensionMappings.push(dimensionIdObj);
                }
            });
        }
        return dimensionMappings;
    }
}

export default reduxUtility.connectComponent({
    component: SelectDimensionsTable,
    stateProps: [
        'lang',
        'groups',
        'models'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest',
        'listGroupsRequest'
    ]
});