/**
 * Created by Administrator on 2016-7-6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Button,Card,Radio,Checkbox,message} from 'antd';

import PartsSwitch from '../components/PartsSwitch';
import SamplesSettingModal from '../components/SamplesSettingModal';

const RadioGroup = Radio.Group;

class CrossCorrelationPartsPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            modalVisible: false,
            data: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            }
        }
    }

    render(){

        const {lang} = this.props;
        const {shopId,partId,regionId} = this.props.params;
        const {data,modalVisible} = this.state;

        return (
            <div className='v-chart-container'>
                <div className='v-left-form' >
                    <Card>
                        <SamplesSettingModal title={lang.changeSamplesSetting} showContent={false} data={data} visible={modalVisible}></SamplesSettingModal>
                        <PartsSwitch shopId={shopId} partId={partId} regionId={regionId} onPartIdChange={this.getPartId.bind(this)}></PartsSwitch>
                        <Button type="primary" >{lang.samplesSelect}</Button>
                    </Card>
                    <Card>

                    </Card>
                </div>
                <div className='v-right-chart-top-tools'>
                    <RadioGroup value='bar'>
                        <Radio key="bar" value='bar'>{lang.tendencyChart}</Radio>
                        <Radio key="line" value='line'>{lang.scatter}</Radio>
                    </RadioGroup>
                    <Checkbox >{lang.showAllSamplesData}</Checkbox>
                    <div className='v-export-btn'>
                        <Button >{lang.export}</Button>
                    </div>
                </div>
                <div className='v-right-chart-content'>
                    <Card></Card>
                </div>
            </div>
        )
    }

    componentWillMount(){
        let data = webtop.getLocalStorageItem('sampleSetting');
        if(data){
            data = webtop.jsonParse(data);
            this.setState({
                data: data
            });
        }
    }

    componentDidMount(){

    }

    componentWillReceiveProps(nextProps) {
        const {partId} = nextProps.params;
        const {models} = nextProps;
        if(partId && !isNaN(parseInt(partId))){
            const model = models.getById(partId);
            if(model){
                const features = model.get('features');
                if(!features){
                    this.props.getModelDetailRequest({modelId:partId});
                }
            }
        }
    }

    componentWillUpdate(nextProps,nextState){
        const isUpdate = nextProps.params.partId != this.props.params.partId ||
            nextProps.params.regionId != this.props.params.regionId ||
            nextState.dimensionId != this.state.dimensionId;
        if(isUpdate){

        }
    }

    getModel(){
        const {partId} = this.props.params;
        if(partId && !isNaN(parseInt(partId))){
            const {models} = this.props;
            const model = models.getById(partId);
            return model;
        }
        return null;
    }

    getPartId(partId){

    }

    getSamplesSettingFormData(values){
        this.setState({
            data: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }
}

export default reduxUtility.connectComponent({
    component: CrossCorrelationPartsPage,
    stateProps: [
        'appState',
        'lang',
        'regions',
        'features',
        'models'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});