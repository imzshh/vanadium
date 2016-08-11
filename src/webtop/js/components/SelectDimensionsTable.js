/**
 * Created by idas on 2016/8/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {message,Table} from 'antd';

import VTable from '../components/VTable';
import SelectPointsForm from '../components/SelectPointsForm';

class SelectDimensionsTable extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectedRowKeys: [],
            firstIndex: null,
            secondIndex: null,
            firstVisible: false,
            secondVisible: false,
            firstDimensions: null,
            secondDimensions: null,
            dimensions: null
        };
        this.modelsRequestFlag = true;
        this.firstFeaturesFlag = true;
        this.secondFeaturesFlag = true;
    }

    render(){
        const {lang,firstPartId,secondPartId} = this.props;
        const {selectedRowKeys,secondVisible,firstVisible,dimensions} = this.state;
        const pointColumns = [{
            key: 1,
            title: lang.pointOfPartOne,
            dataIndex: 'firstDimensionCode',
            width: 120,
            onDbClick: (data,index) => {
                this.handleSwitchFirstDimension(data,index);
            }
        },{
            key: 2,
            title: lang.pointOfPartTwo,
            dataIndex: 'secondDimensionCode',
            width: 120,
            onDbClick: (data,index) => {
                this.handleSwitchSecondDimension(data,index);
            }
        }];
        let pointDataSource = [];
        if(dimensions){
            pointDataSource = dimensions;
        }
        const pointRowSelection = {
            onChange: this.getPointIdsList.bind(this)
        };
        return(
            <div style={{margin:'-10px'}}>
                <VTable rowSelection={pointRowSelection} columns={pointColumns} selectedKeys={selectedRowKeys}
                         dataSource={pointDataSource}></VTable>
                <SelectPointsForm pointsVisible={firstVisible} lang={lang} onDisplay={this.handleShowOrHideFirstModal.bind(this)} partId={firstPartId}
                                  onSelectRow={this.handleSelectedFirstDimensions.bind(this)}></SelectPointsForm>
                <SelectPointsForm pointsVisible={secondVisible} lang={lang} onDisplay={this.handleShowOrHideSecondModal.bind(this)} partId={secondPartId} 
                                  onSelectRow={this.handleSelectedSecondDimensions.bind(this)}></SelectPointsForm>
            </div>
        )
    }

    componentWillReceiveProps(nextProps){
        const {groups,firstPartId} = nextProps;
        if(groups){
            if(firstPartId && !isNaN(parseInt(firstPartId))){
                const {models} = nextProps;
                const model = models.getById(firstPartId);
                if(model){
                    const features = model.get('features');
                    if(!features && this.modelsRequestFlag){
                        this.props.getModelDetailRequest({modelId:firstPartId});
                        this.modelsRequestFlag = false;
                    }
                }
            }
        }else{
            this.props.listGroupsRequest();
        }
    }

    componentWillUpdate(nextProps){
        const {firstPartId,secondPartId,models} = nextProps;
        const {firstDimensions,secondDimensions} = this.props;
        if(models){
            let firstFeatures = null,secondFeatures = null;
            if(firstPartId){
                const model1 =  models.getById(firstPartId);
                if(model1){
                    firstFeatures = model1.get('features');
                }
            }
            if(secondPartId){
                const model2 =  models.getById(secondPartId);
                if(model2){
                    secondFeatures = model2.get('features');
                }
            }
            if(firstPartId != this.props.firstPartId){
                this.firstFeaturesFlag = true;
            }
            if(secondPartId != this.props.secondPartId){
                this.secondFeaturesFlag = true;
            }
            let newFirstDimensions = [],newSecondDimensions = [];
            if(firstDimensions){
                newFirstDimensions = [].concat(firstDimensions);
            }
            if(secondDimensions){
                newSecondDimensions = [].concat(secondDimensions);
            }
            if(firstFeatures && this.firstFeaturesFlag){
                newFirstDimensions = this.getPoints(firstFeatures);
                this.trimDimensionsList(newFirstDimensions,newSecondDimensions);
                this.setState({
                    firstDimensions:firstDimensions
                });
                this.firstFeaturesFlag = false;
            }
            if(secondFeatures && this.secondFeaturesFlag){
                newSecondDimensions = this.getPoints(secondFeatures);
                this.trimDimensionsList(newFirstDimensions,newSecondDimensions);
                this.setState({
                    secondDimensions:secondDimensions
                });
                this.secondFeaturesFlag = false;
            }
        }
    }

    handleSelectedFirstDimensions(obj){
        const {dimensions,firstIndex,selectedRowKeys} = this.state;
        if(dimensions && (firstIndex || firstIndex == 0)){
            const data = [].concat(dimensions),keysData = [].concat(selectedRowKeys);
            const sampleKey = data[firstIndex].key;
            const keys = sampleKey.split('_');
            let key = '';
            if(keys.length == 2){
                if(keys[0] == 'firstDimension'){
                    key = `firstDimension_${obj.id}`;
                }else if(keys[0] == 'secondDimension'){
                    key = `firstDimension_${obj.id}_secondDimension_${keys[1]}`;
                }
            }else if(keys.length == 4){
                key = `firstDimension_${obj.id}_secondDimension_${keys[3]}`;
            }
            const selectedKeyIndex = keysData.indexOf(data[firstIndex].key);
            if(selectedKeyIndex != -1){
                keysData[selectedKeyIndex] = key;
            }
            data[firstIndex].key = key;
            data[firstIndex].firstDimensionCode = obj.code;
            this.setState({
                selectedRowKeys: keysData,
                dimensions: data
            });
        }
    }

    handleSelectedSecondDimensions(obj){
        const {dimensions,secondIndex,selectedRowKeys} = this.state;
        if(dimensions && (secondIndex || secondIndex == 0)){
            const data = [].concat(dimensions),keysData = [].concat(selectedRowKeys);
            const sampleKey = data[secondIndex].key;
            const keys = sampleKey.split('_');
            let key = '';
            if(keys.length == 2){
                if(keys[0] == 'secondDimension'){
                    key = `secondDimension_${obj.id}`;
                }else if(keys[0] == 'firstDimension'){
                    key = `firstDimension_${keys[1]}_secondDimension_${obj.id}`;
                }
            }else if(keys.length == 4){
                key = `firstDimension_${keys[3]}_secondDimension_${obj.id}`;
            }
            const selectedKeyIndex = keysData.indexOf(data[secondIndex].key);
            if(selectedKeyIndex != -1){
                keysData[selectedKeyIndex] = key;
            }
            data[secondIndex].key = key;
            data[secondIndex].secondDimensionCode = obj.code;
            this.setState({
                selectedRowKeys: keysData,
                dimensions: data
            });
        }
    }
    
    handleSwitchFirstDimension(data,index){
        this.setState({
            firstIndex: index,
            firstVisible: true
        });
    }

    handleSwitchSecondDimension(data,index){
        this.setState({
            secondIndex: index,
            secondVisible: true
        });
    }

    handleShowOrHideFirstModal(visible){
        this.setState({
            firstVisible: visible
        });
    }

    handleShowOrHideSecondModal(visible){
        this.setState({
            secondVisible: visible
        });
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

    getPoints(features){
        let points = [];
        if(features){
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

    trimDimensionsList(firstDimensions,secondDimensions){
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
        this.setState({
            dimensions: dimensionsList2
        });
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