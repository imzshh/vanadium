/**
 * Created by benyue.liu on 2016/12/7.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Modal,Button,Form,Radio,Input,message} from 'antd';
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;
import uuid from "node-uuid";

class AddPartSetModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            name: null,
            code: null,
            group: 'no'
        };
    }

    render(){
        const {lang,visible} = this.props;
        const {name,code,group} = this.state;

        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 12 },
        };

        return (
            <Modal title={lang.setPart} visible={visible} onOk={this.handleSetPartOk.bind(this)} onCancel={this.handleSettingCancel.bind(this)}>
                <div className="v-modal-body-padding">
                    <Form horizontal>
                        <Form.Item {...formItemLayout} label={lang.name}>
                            <Input value={name} onChange={this.handlePartNameChange.bind(this)}/>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.NO}>
                            <Input value={code} onChange={this.handlePartCodeChange.bind(this)}/>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.group}>
                            <RadioGroup onChange={this.handleSelectGroupChange.bind(this)} value={group}>
                                <RadioButton value='no'>{lang.noGroup}</RadioButton>
                                <RadioButton value="select">{lang.selectGroup}</RadioButton>
                                <RadioButton value="add">{lang.addGroup}</RadioButton>
                            </RadioGroup>
                        </Form.Item>
                    </Form>
                </div>
            </Modal>
        )
    }

    componentWillReceiveProps(nextProps){
        const {visible} = nextProps;
        if(visible != this.props.visible && visible){
            this.setState({
                name: null,
                code: null,
                group: 'no'
            });
        }
    }

    handlePartNameChange(e){
        this.setState({
            name: e.target.value
        });
    }

    handlePartCodeChange(e){
        this.setState({
            code: e.target.value
        });
    }

    handleSelectGroupChange(e){
        this.setState({
            group: e.target.value
        });
    }

    handleSetPartOk(){
        const {onChange,onShowModal} = this.props;
        const {name,code} = this.state;
        if(onChange){
            let obj = {
                code,
                name,
                id: uuid.v1()
            };
            onChange(obj);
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
    component: AddPartSetModal,
    stateProps: [
        'lang'
    ],
    actionProps: [
    ]
});