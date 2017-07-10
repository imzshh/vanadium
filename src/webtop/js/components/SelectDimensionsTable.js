/**
 * Created by idas on 2016/8/9.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {message,Table} from 'antd';

import VTable from '../components/VTable';
import SelectPointsForm from '../components/SelectPointsForm';

import * as modelApi from '../apis/modelApi';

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
        this.firstDimensionsFlag = true;
        this.secondDimensionsFlag = true;
    }

    render(){
        const {lang,firstPartId,secondPartId} = this.props;
        const {secondVisible,firstVisible,dimensions} = this.state;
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
        const divStyle = {
            margin:'-10px',
            backgroundColor: "#ffffff",
            border: "1px solid #d9d9d9"
        };
        return(
            <div style={divStyle}>
                <VTable rowSelection={pointRowSelection} columns={pointColumns} dataSource={pointDataSource}/>
                <SelectPointsForm visible={firstVisible} onShowModal={this.handleShowOrHideFirstModal.bind(this)} partId={firstPartId}
                                  onSelectRow={this.handleSelectedFirstDimensions.bind(this)}/>
                <SelectPointsForm visible={secondVisible} onShowModal={this.handleShowOrHideSecondModal.bind(this)} partId={secondPartId}
                                  onSelectRow={this.handleSelectedSecondDimensions.bind(this)}/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        if(this.firstDimensionsFlag){
            this.firstDimensionsFlag = false;
            this.getFirstDimensions(this.props);
        }
        if(this.secondDimensionsFlag){
            this.secondDimensionsFlag = false;
            this.getSecondDimensions(this.props);
        }
    }

    shouldComponentUpdate(nextProps,nextState){
        return nextProps.firstPartId != this.props.firstPartId ||
            nextProps.secondPartId != this.props.secondPartId ||
            nextState.firstIndex != this.state.firstIndex ||
            nextState.secondIndex != this.state.secondIndex ||
            nextState.firstVisible != this.state.firstVisible ||
            nextState.secondVisible != this.state.secondVisible ||
            nextState.dimensions != this.state.dimensions;
    }

    componentWillReceiveProps(nextProps){
        const {firstPartId,secondPartId} = nextProps;
        if(firstPartId != this.props.firstPartId){
            if(this.firstDimensionsFlag){
                this.firstDimensionsFlag = false;
                this.getFirstDimensions(nextProps);
            }
        }
        if(secondPartId != this.props.secondPartId){
            if(this.secondDimensionsFlag){
                this.secondDimensionsFlag = false;
                this.getSecondDimensions(nextProps);
            }
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    getFirstDimensions(nowProps){
        const {firstPartId} = nowProps;
        if(firstPartId){
            modelApi.getModelDetail({modelId: firstPartId}).then(({request,body}) => {
                if(this.isMountedFlag){
                    const {secondDimensions} = this.state;
                    this.trimDimensionsList(body.model.dimensions,secondDimensions);
                    this.setState({
                        firstDimensions: body.model.dimensions
                    },() => {
                        this.firstDimensionsFlag = true;
                    });
                }
            }).catch(err => {
                this.props.setError(err);
                this.firstDimensionsFlag = true;
            });
        }else{
            this.firstDimensionsFlag = true;
        }
    }

    getSecondDimensions(nowProps){
        const {secondPartId} = nowProps;
        if(secondPartId){
            modelApi.getModelDetail({modelId: secondPartId}).then(({request,body}) => {
                if(this.isMountedFlag){
                    const {firstDimensions} = this.state;
                    this.trimDimensionsList(firstDimensions,body.model.dimensions);
                    this.setState({
                        secondDimensions: body.model.dimensions
                    },() => {
                        this.secondDimensionsFlag = true;
                    });
                }
            }).catch(err => {
                this.props.setError(err);
                this.secondDimensionsFlag = true;
            });
        }else{
            this.secondDimensionsFlag = true;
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
            },() => {
                const {onChange} = this.props;
                if(onChange){
                    const dimensionMappings = this.trimDimensionIdsList(keysData);
                    onChange(dimensionMappings);
                }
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
            },() => {
                const {onChange} = this.props;
                if(onChange){
                    const dimensionMappings = this.trimDimensionIdsList(keysData);
                    onChange(dimensionMappings);
                }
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
        },() => {
            if(onChange){
                const dimensionMappings = this.trimDimensionIdsList(keys);
                onChange(dimensionMappings);
            }
        });
    }

    trimDimensionsList(firstDimensions,secondDimensions){
        let equalDimensions = [],firstNoEqual = [],secondNoEqual = [];
        let secondDimensionJson = {};
        let equalDimensionCodes = [];
        secondDimensions && secondDimensions.forEach(secondItem => {
            const dimensionCode = secondItem.code;
            if(dimensionCode != null){
                secondDimensionJson['dimension_'+dimensionCode] = {
                    id: secondItem.id,
                    code: dimensionCode
                };
            }
        });
        if(firstDimensions && firstDimensions.length){
            firstDimensions.forEach(firstItem => {
                let firstIsAdd = true;
                const firstDimensionId = firstItem.id;
                const firstDimensionCode = firstItem.code;
                let objTwo = {
                    key: `firstDimension_${firstDimensionId}`,
                    firstDimensionCode: firstDimensionCode
                };
                const equalCodeDimension = secondDimensionJson['dimension_'+firstDimensionCode];
                if(equalCodeDimension){
                    firstIsAdd = false;
                    equalDimensionCodes.push(firstDimensionCode);
                    let objOne = {
                        key: `firstDimension_${firstDimensionId}_secondDimension_${equalCodeDimension.id}`,
                        firstDimensionCode: firstDimensionCode,
                        secondDimensionCode: equalCodeDimension.code
                    };
                    equalDimensions.push(objOne);
                }
                if(firstIsAdd){
                    firstNoEqual.push(objTwo);
                }
            });
        }
        secondDimensions && secondDimensions.forEach(item => {
            const code = item.code;
            if(equalDimensionCodes.indexOf(code) == -1){
                let secondObj = {
                    key: `secondDimension_${item.id}`,
                    secondDimensionCode: code
                };
                secondNoEqual.push(secondObj);
            }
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
                    let dimensionIdObj3 = {
                        dimensionId1: keys[1],
                        dimensionId2: keys[3]
                    };
                    dimensionMappings.push(dimensionIdObj3);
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
        'models'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});