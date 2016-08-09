/**
 * Created by idas on 2016/8/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {message,Table} from 'antd';

import * as correlationApi from '../apis/correlationApi';
import SelectSamplesTableModal from '../components/SelectSamplesTableModal';

class SelectSamplesTable extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectedRowKeys: [],
            firstSamples: null,
            secondSamples: null,
            firstIndex: null,
            visible: false,
            samples: null
        };
    }

    render(){
        const {lang,firstPartId,secondPartId} = this.props;
        const {selectedRowKeys,samples,firstVisible,secondVisible,firstSamples,secondSamples} = this.state;
        let sampleDataSource = [];
        if(samples){
            sampleDataSource = samples;
        }
        const sampleColumns = [{
            title: lang.sampleOfPartOne,
            dataIndex: 'firstSampleCode',
            render: (text,data,index) => {
                return <span onClick={this.handleSwitchFirstSample.bind(this,data,index)}>{data.firstSampleCode}</span>;
            }
        },{
            title: lang.sampleOfPartTwo,
            dataIndex: 'secondSampleCode',
            render: (text,data,index) => {
                return <span onClick={this.handleSwitchSecondSample.bind(this,data,index)}>{data.secondSampleCode}</span>;
            }
        }];
        const sampleRowSelection = {
            selectedRowKeys: selectedRowKeys,
            onChange: this.getSampleIdsList.bind(this)
        };
        return(
            <div>
                <Table rowSelection={sampleRowSelection} columns={sampleColumns} size='middle' scroll={{x:true,y:200}}
                       style={{margin:'-10px'}} pagination={false} dataSource={sampleDataSource}></Table>
                <SelectSamplesTableModal visible={firstVisible} showModal={this.handleShowOrCancelFirstModal.bind(this)} partId={firstPartId}
                            data={firstSamples} onSelect={this.handleFirstSelectedSample.bind(this)}/>
                <SelectSamplesTableModal visible={secondVisible} showModal={this.handleShowOrCancelSecondModal.bind(this)} partId={secondPartId} 
                            data={secondSamples} onSelect={this.handleSecondSelectedSample.bind(this)}/>
            </div>
        )
    }

    componentDidMount(){
        this.getSamplesByFirstPart(this.props);
        this.getSamplesBySecondPart(this.props);
    }

    componentWillUpdate(nextProps,nextState){
        const {firstPartId,secondPartId} = nextProps;
        if(firstPartId != this.props.firstPartId){
            this.getSamplesByFirstPart(nextProps);
        } 
        if(secondPartId != this.props.secondPartId){
            this.getSamplesBySecondPart(nextProps);
        }
    }

    handleFirstSelectedSample(obj){
        const {samples,firstIndex} = this.state;
        if(samples && (firstIndex || firstIndex == 0)){
            let sampleKey = samples[firstIndex].key;
            let keys = sampleKey.split('_');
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
            samples[firstIndex].key = key;
            samples[firstIndex].firstSampleCode = obj.code;
        }
    }

    handleSecondSelectedSample(){
        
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
        const options = {
            modelId: firstPartId,
            measuredAtFrom: firstSampleSetting.timeFrom,
            measuredAtTo: firstSampleSetting.timeTo,
            codes: firstSampleSetting.codes,
            limit: firstSampleSetting.limit
        };
        correlationApi.listCycles(options).then(({request,body}) => {
            const {secondSamples} = this.state;
            this.trimSamplesList(body.cycles,secondSamples);
            this.setState({
                firstSamples: body.cycles
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }

    getSamplesBySecondPart(nowProps){
        const {secondPartId,secondSampleSetting} = nowProps;
        const options = {
            modelId: secondPartId,
            measuredAtFrom: secondSampleSetting.timeFrom,
            measuredAtTo: secondSampleSetting.timeTo,
            codes: secondSampleSetting.codes,
            limit: secondSampleSetting.limit
        };
        correlationApi.listCycles(options).then(({request,body}) => {
            const {firstSamples} = this.state;
            this.trimSamplesList(firstSamples,body.cycles);
            this.setState({
                secondSamples: body.cycles
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }

    trimSamplesList(firstSamples,secondSamples){
        let equalSamples = [],firstNoEqual = [],secondNoEqual = [],newSecondSamples = [];
        if(secondSamples && secondSamples.length){
            newSecondSamples = [].concat(secondSamples);
        }
        if(firstSamples && firstSamples.length){
            firstSamples.forEach(firstItem => {
                let firstIsAdd = true;
                let objTwo = {
                    key: `firstSample_${firstItem.id}`,
                    firstSampleCode: firstItem.code
                };
                newSecondSamples.forEach((secondItem,index) => {
                    if(firstItem.id == secondItem.id){
                        firstIsAdd = false;
                        newSecondSamples.splice(index,1);
                        let objOne = {
                            key: `firstSample_${firstItem.id}_secondSample_${secondItem.id}`,
                            firstSampleCode: firstItem.code,
                            secondSampleCode: secondItem.code
                        };
                        equalSamples.push(objOne);
                    }
                });
                if(firstIsAdd){
                    firstNoEqual.push(objTwo);
                }
            });
        }
        newSecondSamples.forEach(item => {
            let secondObj = {
                key: `secondSample_${item.id}`,
                secondSampleCode: item.code
            };
            secondNoEqual.push(secondObj);
        });
        let samplesList1 = equalSamples.concat(firstNoEqual);
        let samplesList2 = samplesList1.concat(secondNoEqual);
        this.setState({
            samples: samplesList2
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
        });
        if(onChange){
            const cycleMappings = this.trimSampleIdsList(keys);
            onChange(cycleMappings);
        }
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