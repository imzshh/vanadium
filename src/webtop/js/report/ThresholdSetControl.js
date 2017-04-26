/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Modal,InputNumber,Form,message} from 'antd';

class ThresholdSetControl extends Component {

    constructor(props){
        super(props);
        const {spec,reject} = props.value || {};
        this.state = {
            modalVisible: false,
            spec,
            reject
        }
    }

    render(){
        const {lang} = this.props;
        const {modalVisible,spec,reject} = this.state;
        return (
            <div className="v-sixSigma-limit-btn">
                <Button onClick={this.handleShowModalClick.bind(this)}>{lang.thresholdSetting}</Button>
                <Modal maskClosable={false} title={lang.settingSixSigmaThreshold}  visible={modalVisible}
                       onOk={this.handleOKThresholdSetting.bind(this)} onCancel={this.handleHideModal.bind(this)} width="400px">
                    <Form horizontal>
                        <Form.Item>
                            <div className='sixSigmaLimit-form1'>
                                <div className="sixSigmaLimit-form-green"></div>
                                <InputNumber step={0.01} value={spec} onChange={this.getChangeValueSpec.bind(this)}/>
                                > 6σ
                            </div>
                        </Form.Item>
                        <Form.Item>
                            <div className="sixSigmaLimit-form2"><div className="sixSigmaLimit-form-orange">
                            </div>  {reject} >6σ ≥ {spec}</div>
                        </Form.Item>
                        <Form.Item>
                            <div className="sixSigmaLimit-form3">
                                <div className="sixSigmaLimit-form-red"></div>
                                6σ ≥
                                <InputNumber className="sixSigmaLimit-form3-input" step={0.01} value={reject}
                                             onChange={this.getChangeValueReject.bind(this)} />
                            </div>
                        </Form.Item>
                    </Form>
                </Modal>
            </div>
        )
    }

    handleHideModal(){
        this.setState({
            modalVisible: false
        });
    }

    handleShowModalClick(){
        this.setState({
            modalVisible: true
        });
    }

    getChangeValueSpec(value){
        this.setState({
            spec: value
        });
    }

    getChangeValueReject(value){
        this.setState({
            reject: value
        });
    }

    handleOKThresholdSetting(){
        const {onChange} = this.props;
        const {spec,reject} = this.state;
        onChange && onChange({spec,reject});
        this.setState({
            modalVisible: false
        });
    }
}

export default reduxUtility.connectComponent({
    component: ThresholdSetControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
    ]
});