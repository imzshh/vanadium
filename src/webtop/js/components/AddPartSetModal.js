/**
 * Created by benyue.liu on 2016/12/7.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Modal,Button,Form,Radio,Select,Input,message} from 'antd';
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;
const Option = Select.Option;

class AddPartSetModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            name: null,
            group: []
        };
    }

    render(){
        const {lang,visible} = this.props;
        const {name,group} = this.state;

        const formItemLayout = {
            labelCol: { span: 5 },
            wrapperCol: { span: 15 },
        };

        return (
            <Modal title={lang.partMessage} visible={visible} onOk={this.handleSetPartOk.bind(this)} onCancel={this.handleSettingCancel.bind(this)}>
                <div className="v-modal-body-padding" style={{height: 400}}>
                    <Form horizontal>
                        <Form.Item {...formItemLayout} label={lang.name}>
                            <Input value={name} onChange={this.handlePartNameChange.bind(this)}/>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.group}>
                            <Select tags onChange={this.handleSelectGroupChange.bind(this)} value={group}>
                                <Option value='no'>{lang.noGroup}</Option>
                                <Option value="select">{lang.selectGroup}</Option>
                                <Option value="add">{lang.addGroup}</Option>
                            </Select>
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
                group: []
            });
        }
    }

    handlePartNameChange(e){
        this.setState({
            name: e.target.value
        });
    }

    handleSelectGroupChange(values){
        this.setState({
            group: values
        });
    }

    handleSetPartOk(){
        const {onChange,onShowModal} = this.props;
        const {name,group} = this.state;
        if(onChange){
            let obj = {
                code: name,
                name,
                group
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