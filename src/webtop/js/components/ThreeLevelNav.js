/**
 * Created by Administrator on 2016/6/16.
 */
import React, {Component, PropTypes} from 'react';
import {Link} from 'react-router';
import {Menu} from 'antd';
import * as reduxUtility from '../utilities/reduxUtility';

const MenuItem = Menu.Item;

class ThreeLevelNav extends Component {

    render(){
        let {data,routes,params} = this.props;
        let selectedKey = '';
        if(data && data.length){
            data.forEach(item => {
                if(routes){
                    if(routes.length == 3){
                        if(params){
                            selectedKey = params;
                        }
                    }else if(routes.length == 4){
                        if(routes[3].path.indexOf(item.name) != -1){
                            selectedKey = item.name;
                        }
                    }
                }
            });
        }
        const linkNav = this.forEachData(data);
        return(
            <Menu className='v-three-level-menu' selectedKeys={[selectedKey]} mode='horizontal'>
                {linkNav}
            </Menu>
        )
    }

    componentWillMount(){
        this.pushPage();
    }

    pushPage(){
        let {data,routes,context} = this.props;
        if(data && data.length){
            let path = data[0].url;
            data.forEach(item => {
                if(routes[3] && (routes[3].path.indexOf(item.name) != -1)){
                    path = item.url;
                }
            });
            if(routes && routes.length == 3){
                if(routes[2].path.indexOf("fixtures") == -1){
                    context.router.push(path);
                }
            }
        }
    }

    forEachData(data){
        let liList = [];
        if(data && data.length){
            data.forEach(item => {
                liList.push(<MenuItem key={item.name}><Link to={item.url}>{item.label}</Link></MenuItem>);
            });
        }
        return liList;
    }
}

export default reduxUtility.connectComponent({
    component: ThreeLevelNav,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});