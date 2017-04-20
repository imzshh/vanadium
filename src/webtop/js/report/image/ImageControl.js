/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component, PropTypes} from 'react';

class ImageControl extends Component {

    render() {
        const {params,zIndex} = this.props;
        const {style,imageData = ''} = params || {};
        let defaultStyle = {
            width: 200,
            height: 200
        };
        if(style){
            defaultStyle = Object.assign(defaultStyle,style);
        }
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,style,{zIndex: zIndex});
        }
        return <div style={defaultStyle} onMouseDown={this.handleSelectCurrentImageComponent.bind(this)}>
            <img src={'data:image/jpg;base64,' + imageData} alt="No image selected" width={defaultStyle.width}
                 height={defaultStyle.height} className="v-report-image"/>
        </div>
    }

    handleSelectCurrentImageComponent(){
        const {onSet,params} = this.props;
        const {style} = params || {};
        let defaultStyle = {
            width: 200,
            height: 200
        };
        if(style){
            defaultStyle = Object.assign(defaultStyle,style);
        }
        onSet && onSet(defaultStyle);
    }
}

module.exports = ImageControl;