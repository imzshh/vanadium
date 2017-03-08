/**
 * Created by benyue.liu on 2017/1/5.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Modal,Button,Form,Radio,Input,message} from 'antd';

class AddPartGroupModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            name: null
        };
    }

    render(){
        const {lang,visible} = this.props;
        const {name} = this.state;

        const formItemLayout = {
            labelCol: { span: 5 },
            wrapperCol: { span: 15 },
        };

        return (
            <Modal maskClosable={false} title={lang.groupName} visible={visible} onOk={this.handleSetPartGroupOk.bind(this)}
                   onCancel={this.handleSetPartGroupCancel.bind(this)}>
                <div className="v-modal-body-padding">
                    <Form horizontal>
                        <Form.Item {...formItemLayout} label={lang.name}>
                            <Input value={name} placeholder={lang.name} onChange={this.handlePartGroupNameChange.bind(this)}/>
                        </Form.Item>
                    </Form>
                </div>
            </Modal>
        )
    }

    componentWillMount(){
        const {value} = this.props;
        this.setState({
            name: value
        });
    }

    componentDidMount(){
        this.isMountedFlag = true;
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    componentWillReceiveProps(nextProps){
        const {visible,value} = nextProps;
        if(visible != this.props.visible && visible){
            this.setState({
                name: value
            });
        }
    }

    handlePartGroupNameChange(e){
        this.setState({
            name: e.target.value
        });
    }

    handleSetPartGroupOk(){
        const {onChange,onShowModal,lang} = this.props;
        const {name} = this.state;
        if(!name){
            message.error(lang.nameNotNull);
            return;
        }
        if(onChange){
            onChange(name);
        }
        if(onShowModal){
            onShowModal(false);
        }
    }

    handleSetPartGroupCancel(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: AddPartGroupModal,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});