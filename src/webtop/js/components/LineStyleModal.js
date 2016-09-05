/**
 * Created by benyue.liu on 2016/9/5.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Form,Select,InputNumber,Modal,Input,message} from 'antd';
const Option = Select.Option;

class LineStyleModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            width: 2,
            type: 'solid'
        };
    }

    render(){
        const {lang,visible} = this.props;
        const {width,type} = this.state;
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 12,offset: 1}
        };
        return (
            <Modal title={lang.settingLine} visible={visible} onOk={this.handleSettingLineOk.bind(this)} onCancel={this.handleSettingCancel.bind(this)}>
                <div className="v-modal-body-padding">
                    <Form form={this.props.form} horizontal>
                        <Form.Item {...formItemLayout} label={lang.lineWidth}>
                            <InputNumber value={width} onChange={this.handleLineWidthChange.bind(this)} />
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.lineType}>
                            <Select value={type} onChange={this.handleLineTypeChange.bind(this)}>
                                <Option value="solid">{lang.solidLine}</Option>
                                <Option value="dashed">{lang.dashedLine}</Option>
                            </Select>
                        </Form.Item>
                    </Form>
                </div>
            </Modal>
        )
    }

    handleLineWidthChange(value){
        this.setState({
            width: value
        });
    }

    handleLineTypeChange(value){
        this.setState({
            type: value
        });
    }

    handleSettingLineOk(){
        const {onShowModal,onChange} = this.props;
        if(onChange){
            const {width,type} = this.state;
            const lineObj = {
                width: width,
                type: type
            };
            onChange(lineObj);
        }
        if(onShowModal){
            onShowModal(false);
        }
    }

    handleSettingCancel(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: LineStyleModal,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});