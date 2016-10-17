/**
 * Created by benyue.liu on 2016/10/14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Button,Input,message} from 'antd';

import SkeletonChart from '../components/SkeletonChart';
import SamplesSettingModal from '../components/SamplesSettingModal';

class SkeletonChartViewAndEditBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            skeletonName: '',
            sampleSetData: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            },
            features: [],
            backgroundImageBase64Data: '',
            sampleSetModalVisible: false
        };
    }

    render(){
        const {lang} = this.props;
        const {skeletonName,sampleSetData,sampleSetModalVisible,features,backgroundImageBase64Data} = this.state;
        const skeletonChartStyle = {
            position: 'relative',
            top: 0,
            left: 0,
            width: '500px',
            height: '500px'
        };
        return (
            <div>
                <div className='v-pointchart-content-top-tool'>
                    <ul className="v-report-name-ul">
                        <li>{lang.name}</li>
                        <li><Input value={skeletonName} disabled={true}/></li>
                    </ul>
                    <div className='v-toolbar' style={{marginLeft: '240px'}}>
                        <Button onClick={this.handleShowSampleSetModal.bind(this)}>{lang.sampleSet}</Button>
                        <SamplesSettingModal title={lang.changeSamplesSetting} data={sampleSetData} visible={sampleSetModalVisible} showContent={false}
                                             onQuery={this.getSampleSetFormData.bind(this)} onShowModal={this.handleHideSampleSetModal.bind(this)}/>
                    </div>
                </div>
                <div className="v-pointchart-content-chart">
                    <SkeletonChart style={skeletonChartStyle} data={features} imgData={backgroundImageBase64Data} animation={false}/>
                </div>
            </div>
        )
    }

    componentWillMount(){
        let sample = webtop.getLocalStorageItem('sampleSetting');
        if(sample){
            sample = webtop.jsonParse(sample);
            this.setState({
                sampleSetData: sample
            });
        }
        const {data} = this.props;
        if(data){
            const components = data.detail.components;
            const features = components[0].componentConfig ? components[0].componentConfig.features : [];
            this.setState({
                skeletonName: data.name,
                features: features,
                backgroundImageBase64Data: components[0].backgroundImageBase64Data
            });
        }
    }

    componentDidMount(){

    }

    handleShowSampleSetModal(){
        this.setState({
            sampleSetModalVisible: true
        });
    }

    handleHideSampleSetModal(visible){
        this.setState({
            sampleSetModalVisible: visible
        });
    }

    getSampleSetFormData(values){
        this.setState({
            sampleSetData: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }
}

export default reduxUtility.connectComponent({
    component: SkeletonChartViewAndEditBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});