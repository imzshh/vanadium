/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Card,message} from 'antd';

import SamplesSettingModal from '../components/SamplesSettingModal';

class SampleSetControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            modalVisible: false
        }
    }

    render(){
        const {lang,value} = this.props;
        const {modalVisible} = this.state;
        return (
            <div>
                <SamplesSettingModal title={lang.changeSamplesSetting} data={value} visible={modalVisible} showContent={false}
                                     onQuery={this.getFormData.bind(this)} onShowModal={this.handleHideModal.bind(this)}/>
                <Button style={{position: 'relative'}} onClick={this.handleShowModalClick.bind(this)}>
                    {lang.sampleSet}
                </Button>
            </div>
        )
    }

    handleHideModal(visible){
        this.setState({
            modalVisible: visible
        });
    }

    handleShowModalClick(){
        this.setState({
            modalVisible: true
        });
    }

    getFormData(values){
        const {onChange} = this.props;
        onChange && onChange(values);
    }
}

export default reduxUtility.connectComponent({
    component: SampleSetControl,
    stateProps: [
        'lang'
    ],
    actionProps: []
});