/**
 * Created by idas on 2016/8/9.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {message,Table} from 'antd';

import * as cyclesApi from '../apis/cyclesApi';
import SelectSamplesTableModal from '../components/SelectSamplesTableModal';
import VTable from '../components/VTable';

class SelectSamplesTable extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectedRowKeys: [],
            firstSamples: null,
            secondSamples: null,
            firstIndex: null,
            secondIndex: null,
            firstVisible: false,
            secondVisible: false,
            samples: null
        };
        this.firstSamplesRequestFlag = true;
        this.secondSamplesRequestFlag = true;
    }

    render(){
        const {lang,firstPartId,secondPartId} = this.props;
        const {samples,firstVisible,secondVisible,firstSamples,secondSamples} = this.state;
        let sampleDataSource = [];
        if(samples){
            sampleDataSource = samples;
        }
        const sampleColumns = [{
            key: 1,
            title: lang.sampleOfPartOne,
            dataIndex: 'firstSampleCode',
            width: 120,
            onDbClick: (data,index) => {
                this.handleSwitchFirstSample(data,index);
            }
        },{
            key: 2,
            title: lang.sampleOfPartTwo,
            dataIndex: 'secondSampleCode',
            width: 120,
            onDbClick: (data,index) => {
                this.handleSwitchSecondSample(data,index);
            }
        }];
        const sampleRowSelection = {
            onChange: this.getSampleIdsList.bind(this)
        };
        const divStyle = {
            margin:'-10px',
            backgroundColor: "#ffffff",
            border: "1px solid #d9d9d9"
        };
        return(
            <div style={divStyle}>
                <VTable rowSelection={sampleRowSelection} columns={sampleColumns} dataSource={sampleDataSource} onReSetData={this.handleReSetDataSource.bind(this)}/>
                <SelectSamplesTableModal visible={firstVisible} showModal={this.handleShowOrCancelFirstModal.bind(this)} partId={firstPartId}
                            data={firstSamples} onSelect={this.handleFirstSelectedSample.bind(this)}/>
                <SelectSamplesTableModal visible={secondVisible} showModal={this.handleShowOrCancelSecondModal.bind(this)} partId={secondPartId} 
                            data={secondSamples} onSelect={this.handleSecondSelectedSample.bind(this)}/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        if(this.firstSamplesRequestFlag){
            this.firstSamplesRequestFlag = false;
            this.getSamplesByFirstPart(this.props);
        }
        if(this.secondSamplesRequestFlag){
            this.secondSamplesRequestFlag = false;
            this.getSamplesBySecondPart(this.props);
        }
    }

    shouldComponentUpdate(nextProps,nextState){
        return nextProps.firstPartId != this.props.firstPartId ||
            nextProps.secondPartId != this.props.secondPartId ||
            nextState.firstIndex != this.state.firstIndex ||
            nextState.secondIndex != this.state.secondIndex ||
            nextState.firstVisible != this.state.firstVisible ||
            nextState.secondVisible != this.state.secondVisible ||
            nextState.samples != this.state.samples;
    }

    componentWillReceiveProps(nextProps){
        const {firstPartId,secondPartId} = nextProps;
        if(firstPartId != this.props.firstPartId){
            if(this.firstSamplesRequestFlag){
                this.firstSamplesRequestFlag = false;
                this.getSamplesByFirstPart(nextProps);
            }
        } 
        if(secondPartId != this.props.secondPartId){
            if(this.secondSamplesRequestFlag){
                this.secondSamplesRequestFlag = false;
                this.getSamplesBySecondPart(nextProps);
            }
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleReSetDataSource(data,keys){
        this.setState({
            samples: data
        });
    }

    handleSwitchFirstSample(data,index){
        this.setState({
            firstIndex: index,
            firstVisible: true
        });
    }

    handleSwitchSecondSample(data,index){
        this.setState({
            secondIndex: index,
            secondVisible: true
        });
    }

    getSampleIdsList(keys){
        const {onChange} = this.props;
        this.setState({
            selectedRowKeys: keys
        },() => {
            if(onChange){
                const cycleMappings = this.trimSampleIdsList(keys);
                onChange(cycleMappings);
            }
        });
    }

    handleFirstSelectedSample(obj){
        const {samples,firstIndex,selectedRowKeys} = this.state;
        if(samples && (firstIndex || firstIndex == 0)){
            const data = [].concat(samples),keysData = [].concat(selectedRowKeys);
            const sampleKey = data[firstIndex].key;
            const keys = sampleKey.split('_');
            let key = '';
            if(keys.length == 2){
                if(keys[0] == 'firstSample'){
                    key = `firstSample_${obj.id}`;
                }else if(keys[0] == 'secondSample'){
                    key = `firstSample_${obj.id}_secondSample_${keys[1]}`;
                }
            }else if(keys.length == 4){
                key = `firstSample_${obj.id}_secondSample_${keys[3]}`;
            }
            const selectedKeyIndex = keysData.indexOf(data[firstIndex].key);
            if(selectedKeyIndex != -1){
                keysData[selectedKeyIndex] = key;
            }
            data[firstIndex].key = key;
            data[firstIndex].firstSampleCode = obj.code;
            this.setState({
                selectedRowKeys: keysData,
                samples: data
            },() => {
                const {onChange} = this.props;
                if(onChange){
                    const cycleMappings = this.trimSampleIdsList(keysData);
                    onChange(cycleMappings);
                }
            });
        }
    }

    handleSecondSelectedSample(obj){
        const {samples,secondIndex,selectedRowKeys} = this.state;
        if(samples && (secondIndex || secondIndex == 0)){
            const data = [].concat(samples),keysData = [].concat(selectedRowKeys);
            const sampleKey = data[secondIndex].key;
            const keys = sampleKey.split('_');
            let key = '';
            if(keys.length == 2){
                if(keys[0] == 'secondSample'){
                    key = `secondSample_${obj.id}`;
                }else if(keys[0] == 'firstSample'){
                    key = `firstSample_${keys[1]}_secondSample_${obj.id}`;
                }
            }else if(keys.length == 4){
                key = `firstSample_${keys[3]}_secondSample_${obj.id}`;
            }
            const selectedKeyIndex = keysData.indexOf(data[secondIndex].key);
            if(selectedKeyIndex != -1){
                keysData[selectedKeyIndex] = key;
            }
            data[secondIndex].key = key;
            data[secondIndex].secondSampleCode = obj.code;
            this.setState({
                selectedRowKeys: keysData,
                samples: data
            },() => {
                const {onChange} = this.props;
                if(onChange){
                    const cycleMappings = this.trimSampleIdsList(keysData);
                    onChange(cycleMappings);
                }
            });
        }
    }

    handleShowOrCancelFirstModal(visible){
        this.setState({
            firstVisible: visible
        });
    }

    handleShowOrCancelSecondModal(visible){
        this.setState({
            secondVisible: visible
        });
    }

    getSamplesByFirstPart(nowProps){
        const {firstPartId,firstSampleSetting} = nowProps;
        if(firstPartId){
            const options = {
                modelId: firstPartId,
                measuredAtFrom: firstSampleSetting.timeFrom,
                measuredAtTo: firstSampleSetting.timeTo,
                codes: firstSampleSetting.codes,
                limit: firstSampleSetting.limit
            };
            cyclesApi.listCycles(options).then(({request,body}) => {
                if(this.isMountedFlag){
                    const {secondSamples} = this.state;
                    this.trimSamplesList(body.cycles,secondSamples);
                    this.setState({
                        firstSamples: body.cycles
                    });
                    this.firstSamplesRequestFlag = true;
                }
            }).catch(err => {
                this.props.setError(err);
                this.firstSamplesRequestFlag = true;
            });
        }else{
            this.firstSamplesRequestFlag = true;
        }
    }

    getSamplesBySecondPart(nowProps){
        const {secondPartId,secondSampleSetting} = nowProps;
        if(secondPartId){
            const options = {
                modelId: secondPartId,
                measuredAtFrom: secondSampleSetting.timeFrom,
                measuredAtTo: secondSampleSetting.timeTo,
                codes: secondSampleSetting.codes,
                limit: secondSampleSetting.limit
            };
            cyclesApi.listCycles(options).then(({request,body}) => {
                if(this.isMountedFlag){
                    const {firstSamples} = this.state;
                    this.trimSamplesList(firstSamples,body.cycles);
                    this.setState({
                        secondSamples: body.cycles
                    });
                    this.secondSamplesRequestFlag = true;
                }
            }).catch(err => {
                this.props.setError(err);
                this.secondSamplesRequestFlag = true;
            });
        }else{
            this.secondSamplesRequestFlag = true;
        }
    }

    trimSamplesList(firstSamples,secondSamples){
        let equalSamples = [],firstNoEqual = [],secondNoEqual = [];
        let secondSampleJson = {};
        let equalSampleCodes = [];
        secondSamples && secondSamples.forEach(secondItem => {
            const sampleId = secondItem.id;
            const sampleCode = secondItem.code;
            if(sampleCode != null){
                secondSampleJson['sample_'+ sampleCode] = {
                    id: sampleId,
                    code: sampleCode
                }
            }
        });
        if(firstSamples && firstSamples.length){
            firstSamples.forEach(firstItem => {
                let firstIsAdd = true;
                let objTwo = {
                    key: `firstSample_${firstItem.id}`,
                    firstSampleCode: firstItem.code
                };
                const equalSampleCode = secondSampleJson['sample_'+ firstItem.code];
                if(equalSampleCode){
                    firstIsAdd = false;
                    equalSampleCodes.push(firstItem.code);
                    let objOne = {
                        key: `firstSample_${firstItem.id}_secondSample_${equalSampleCode.id}`,
                        firstSampleCode: firstItem.code,
                        secondSampleCode: equalSampleCode.code
                    };
                    equalSamples.push(objOne);
                }
                if(firstIsAdd){
                    firstNoEqual.push(objTwo);
                }
            });
        }
        secondSamples && secondSamples.forEach(item => {
            if(equalSampleCodes.indexOf(item.code) == -1){
                let secondObj = {
                    key: `secondSample_${item.id}`,
                    secondSampleCode: item.code
                };
                secondNoEqual.push(secondObj);
            }
        });
        let samplesList1 = equalSamples.concat(firstNoEqual);
        let samplesList2 = samplesList1.concat(secondNoEqual);
        this.setState({
            samples: samplesList2
        });
    }

    trimSampleIdsList(keys){
        let cycleMappings = [];
        if(keys && keys.length){
            keys.forEach(sample => {
                let keys = sample.split('_');
                if(keys.length == 4){
                    let sampleIdObj = {
                        cycleId1: keys[1],
                        cycleId2: keys[3]
                    };
                    cycleMappings.push(sampleIdObj);
                }
            });
        }
        return cycleMappings;
    }
}

export default reduxUtility.connectComponent({
    component: SelectSamplesTable,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});