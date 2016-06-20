/**
 * Created by Administrator on 2016/6/16.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';
import {Menu} from 'antd';

class TopMenu extends Component {

    constructor(props){
        super(props);
        this.state = {
            current: '33'
        }
    }

    render(){

        let {lang,data} = this.props;
        let menus = [];
        if(data){
            data.forEach(item => {
                let menuHtml = <Menu.Item key={item.id}><Link to='/launchpad'>{item.name}</Link></Menu.Item>;
                menus.push(menuHtml);
            });
        }
        return (
            <Menu onClick={this.handleClick.bind(this)} selectedKeys={[this.state.current]} mode="horizontal">
                {menus}
            </Menu>
        )
    }

    componentWillMount(){
        const {data} = this.props;
        if(data){
            this.setState({
                current: data[0].id + ''
            });
            if(this.props.onMenuId){
                this.props.onMenuId(data[0].id + '');
            }
        }
    }

    handleClick(e){
        this.setState({
            current: e.key
        });
        if(this.props.onMenuId){
            this.props.onMenuId(e.key);
        }
    }
}

export default reduxUtility.connectComponent({
    component: TopMenu,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});